import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';

const profileA = {
  name: 'Ada Lovelace',
  summary: 'Analyst and writer on computing engines.',
  contact: {
    email: 'ada@example.com',
    phone: null,
    location: 'London',
    links: ['https://example.com/ada'],
  },
  skills: ['Mathematics', 'Technical writing'],
  education: [
    {
      institution: 'Home tutoring',
      degree: null,
      field: 'Mathematics',
      startDate: null,
      endDate: null,
      details: null,
    },
  ],
  experience: [
    {
      title: 'Analyst',
      company: 'Analytical Engine project',
      location: null,
      startDate: '1842',
      endDate: '1843',
      highlights: ['Wrote the first published algorithm for the engine'],
    },
  ],
  projects: [
    {
      name: 'Notes on the Analytical Engine',
      description: null,
      technologies: [],
      link: null,
    },
  ],
};

const profileB = {
  ...profileA,
  name: 'Bob Builder',
  skills: ['Carpentry'],
  experience: [],
};

let mongo;
let clientCount = 0;

// A logged-in agent with its own IP, so signups never share a rate-limit bucket.
async function signedInUser(email) {
  clientCount += 1;
  const agent = request
    .agent(app)
    .set('X-Forwarded-For', `10.1.0.${clientCount}`);
  await agent
    .post('/api/auth/signup')
    .send({ email, password: 'long-enough-password' })
    .expect(201);
  return agent;
}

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

describe('/api/profile', () => {
  it('requires a session', async () => {
    const res = await request(app).get('/api/profile');

    expect(res.status).toBe(401);
  });

  it('returns null before a profile exists, then saves, reads and deletes it', async () => {
    const ada = await signedInUser('ada@example.com');

    expect((await ada.get('/api/profile')).body).toEqual({ profile: null });

    const saved = await ada.put('/api/profile').send(profileA);
    expect(saved.status).toBe(200);
    expect(saved.body).toEqual({ profile: profileA });
    expect((await ada.get('/api/profile')).body).toEqual({ profile: profileA });

    expect((await ada.delete('/api/profile')).status).toBe(204);
    expect((await ada.get('/api/profile')).body).toEqual({ profile: null });
  });

  it('replaces the whole profile on save, so removed entries disappear', async () => {
    const ada = await signedInUser('ada@example.com');
    await ada.put('/api/profile').send(profileA);

    const res = await ada
      .put('/api/profile')
      .send({ ...profileA, experience: [], skills: ['Poetry'] });

    expect(res.body.profile.experience).toEqual([]);
    expect(res.body.profile.skills).toEqual(['Poetry']);
  });

  it('rejects a profile with missing or wrongly typed fields', async () => {
    const ada = await signedInUser('ada@example.com');
    const withoutSkills = { ...profileA };
    delete withoutSkills.skills;

    const missing = await ada.put('/api/profile').send(withoutSkills);
    const wrongType = await ada
      .put('/api/profile')
      .send({ ...profileA, education: 'none' });

    expect(missing.status).toBe(400);
    expect(missing.body.error.message).toMatch(/skills/);
    expect(wrongType.status).toBe(400);
  });

  it('rejects required entry fields that are blank after trimming', async () => {
    const ada = await signedInUser('ada@example.com');
    const blankTitle = {
      ...profileA,
      experience: [{ ...profileA.experience[0], title: '   ' }],
    };

    const res = await ada.put('/api/profile').send(blankTitle);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/experience\.0\.title/);
  });

  it('never lets user B read, change or delete user A’s profile', async () => {
    const ada = await signedInUser('ada@example.com');
    const bob = await signedInUser('bob@example.com');
    await ada.put('/api/profile').send(profileA);

    expect((await bob.get('/api/profile')).body).toEqual({ profile: null });

    await bob.put('/api/profile').send(profileB).expect(200);
    await bob.delete('/api/profile').expect(204);

    expect((await ada.get('/api/profile')).body).toEqual({ profile: profileA });
  });
});
