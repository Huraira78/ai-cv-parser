import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import {
  AUTH_COOKIE_NAME,
  AUTH_RATE_LIMIT,
  SIGNUP_RATE_LIMIT,
} from '../src/config/constants.js';

const credentials = { email: 'Ada@Example.com', password: 'correct-horse-1' };
let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

let clientCount = 0;

// Each client has its own IP (trusted via X-Forwarded-For), so tests never share a rate-limit bucket.
function client() {
  clientCount += 1;
  return request
    .agent(app)
    .set('X-Forwarded-For', `10.0.${clientCount >> 8}.${clientCount & 255}`);
}

function sessionCookie(res) {
  return res.headers['set-cookie']?.find((c) =>
    c.startsWith(`${AUTH_COOKIE_NAME}=`),
  );
}

describe('POST /api/auth/signup', () => {
  it('creates the account, sets an httpOnly cookie and never returns the hash', async () => {
    const res = await client().post('/api/auth/signup').send(credentials);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      user: { id: expect.any(String), email: 'ada@example.com' },
    });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    const cookie = sessionCookie(res);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Path=\//);
  });

  it('rejects a duplicate email regardless of case', async () => {
    await client().post('/api/auth/signup').send(credentials);
    const res = await client()
      .post('/api/auth/signup')
      .send({ ...credentials, email: 'ADA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('rejects an invalid email or a short password', async () => {
    const res = await client()
      .post('/api/auth/signup')
      .send({ email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toMatch(/email/);
    expect(res.body.error.message).toMatch(/password/);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the right password', async () => {
    await client().post('/api/auth/signup').send(credentials);
    const res = await client().post('/api/auth/login').send(credentials);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('ada@example.com');
    expect(sessionCookie(res)).toBeDefined();
  });

  it('gives the same 401 for a wrong password and an unknown email', async () => {
    await client().post('/api/auth/signup').send(credentials);
    const wrongPassword = await client()
      .post('/api/auth/login')
      .send({ ...credentials, password: 'wrong-password' });
    const unknownEmail = await client()
      .post('/api/auth/login')
      .send({ ...credentials, email: 'nobody@example.com' });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(sessionCookie(wrongPassword)).toBeUndefined();
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});

describe('auth rate limits', () => {
  it('returns 429 once one IP exceeds the login limit', async () => {
    const sameIp = client();
    const attempt = () => sameIp.post('/api/auth/login').send({});

    for (let i = 0; i < AUTH_RATE_LIMIT.limit; i += 1) {
      expect((await attempt()).status).toBe(400);
    }
    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });

  it('limits new accounts per IP separately from logins', async () => {
    const sameIp = client();
    const attempt = () => sameIp.post('/api/auth/signup').send({});

    for (let i = 0; i < SIGNUP_RATE_LIMIT.limit; i += 1) {
      expect((await attempt()).status).toBe(400);
    }

    expect((await attempt()).status).toBe(429);
    expect((await sameIp.post('/api/auth/login').send({})).status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 without a cookie', async () => {
    const res = await client().get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 for a tampered token', async () => {
    const res = await client()
      .get('/api/auth/me')
      .set('Cookie', `${AUTH_COOKIE_NAME}=not.a.real.token`);

    expect(res.status).toBe(401);
  });

  it('returns the user for a valid session, and 401 after logout', async () => {
    const agent = client();
    await agent.post('/api/auth/signup').send(credentials);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      user: { id: expect.any(String), email: 'ada@example.com' },
    });

    const logout = await agent.post('/api/auth/logout');
    expect(logout.status).toBe(204);
    expect(sessionCookie(logout)).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });
});
