import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import app from '../src/app.js';
import { AUTH_COOKIE_NAME } from '../src/config/constants.js';
import { env } from '../src/config/env.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('app', () => {
  it('GET /api/health returns 200 with noindex and no-store headers', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['x-robots-tag']).toBe('noindex');
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('returns 503 when the database is unreachable, then retries the connection', async () => {
    const connect = vi
      .spyOn(mongoose, 'connect')
      .mockRejectedValue(new Error('querySrv ENOTFOUND'));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const token = jwt.sign({}, env.JWT_SECRET, {
      subject: new mongoose.Types.ObjectId().toString(),
    });
    const get = () =>
      request(app)
        .get('/api/profile')
        .set('Cookie', `${AUTH_COOKIE_NAME}=${token}`);

    const first = await get();
    const second = await get();

    expect(first.status).toBe(503);
    expect(first.body.error.code).toBe('DB_UNAVAILABLE');
    expect(second.status).toBe(503);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('unknown routes return a JSON 404 error', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    });
  });

  it('malformed JSON returns 400 without parser internals', async () => {
    const res = await request(app)
      .post('/api/does-not-exist')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'The request body is not valid JSON.',
    });
    expect(res.headers['x-robots-tag']).toBe('noindex');
  });

  it('other body parser client errors keep their 4xx status', async () => {
    const res = await request(app)
      .post('/api/does-not-exist')
      .set('Content-Type', 'application/json; charset=latin9')
      .send('{}');

    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});
