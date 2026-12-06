import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import app from '../src/app.js';
import {
  MAX_JOB_DESCRIPTION_CHARS,
  MAX_VERSIONS_PER_USER,
} from '../src/config/constants.js';

const { create } = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock('groq-sdk', () => ({
  default: class Groq {
    chat = { completions: { create } };
  },
}));

const content = {
  name: 'Ada Lovelace',
  summary: 'Backend engineer building APIs.',
  contact: { email: 'ada@example.com', phone: null, location: null, links: [] },
  skills: ['Node.js'],
  education: [],
  experience: [
    {
      title: 'Backend Engineer',
      company: 'Acme',
      location: null,
      startDate: '2018',
      endDate: null,
      highlights: ['Built REST APIs'],
    },
  ],
  projects: [],
};

const newVersion = {
  title: 'Acme backend role',
  targetRole: 'Backend Engineer',
  jobDescription:
    'Acme is hiring a backend engineer with Node.js and Kubernetes to build REST APIs.',
  content,
};

const insights = {
  requiredSkills: ['Node.js', 'Kubernetes'],
  keywords: ['REST APIs'],
  suggestions: ['Move your API work to the top of your experience.'],
};

const reply = (value) => ({
  choices: [{ message: { content: JSON.stringify(value) } }],
});

let mongo;
let clientCount = 0;

// A logged-in agent with its own IP and user, so rate-limit buckets are never shared.
async function signedInUser() {
  clientCount += 1;
  const agent = request
    .agent(app)
    .set('X-Forwarded-For', `10.4.0.${clientCount}`);
  await agent
    .post('/api/auth/signup')
    .send({
      email: `versions${clientCount}@example.com`,
      password: 'long-enough-password',
    })
    .expect(201);
  return agent;
}

async function createdVersion(agent, fields = newVersion) {
  const res = await agent.post('/api/versions').send(fields).expect(201);
  return res.body.version;
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(() => {
  create.mockReset();
  vi.spyOn(console, 'info').mockImplementation(() => {});
});

afterEach(async () => {
  vi.restoreAllMocks();
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('/api/versions', () => {
  it('requires a session', async () => {
    const res = await request(app).get('/api/versions');

    expect(res.status).toBe(401);
  });

  it('creates, lists and reads a version', async () => {
    const agent = await signedInUser();

    const version = await createdVersion(agent);
    const list = await agent.get('/api/versions').expect(200);
    const read = await agent.get(`/api/versions/${version.id}`).expect(200);

    expect(version).toMatchObject({ ...newVersion, analysis: null });
    expect(version).not.toHaveProperty('userId');
    expect(list.body.versions).toEqual([
      {
        id: version.id,
        title: newVersion.title,
        targetRole: newVersion.targetRole,
        atsScore: null,
        updatedAt: version.updatedAt,
      },
    ]);
    expect(read.body.version).toEqual(version);
  });

  it('ignores fields the client may not set', async () => {
    const userA = await signedInUser();
    const userB = await signedInUser();
    const other = await createdVersion(userB);
    const forged = {
      ...newVersion,
      _id: other.id,
      userId: other.id,
      analysis: { atsScore: 100 },
    };

    const version = await createdVersion(userA, forged);

    expect(version.id).not.toBe(other.id);
    expect(version.analysis).toBeNull();
    await userA.get(`/api/versions/${version.id}`).expect(200);
    await userB.get(`/api/versions/${other.id}`).expect(200);
  });

  it('validates the body and the id', async () => {
    const agent = await signedInUser();

    const blankTitle = await agent
      .post('/api/versions')
      .send({ ...newVersion, title: '  ' });
    const badId = await agent.get('/api/versions/not-an-id');

    expect(blankTitle.status).toBe(400);
    expect(blankTitle.body.error.message).toMatch(/title/);
    expect(badId.status).toBe(400);
  });

  it('analyses a saved version and stores the code-computed score', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent);
    create.mockResolvedValue(reply(insights));

    const res = await agent
      .post(`/api/versions/${version.id}/analysis`)
      .expect(200);
    const list = await agent.get('/api/versions').expect(200);

    // Skills 1/2 of 30, keywords 1/1 of 50, sections 5/6 of 20 (no education).
    expect(res.body.version.analysis).toMatchObject({
      atsScore: 82,
      missingKeywords: ['Kubernetes'],
      suggestions: insights.suggestions,
    });
    expect(list.body.versions[0].atsScore).toBe(82);
  });

  it('clears a stale analysis when the version is edited', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent);
    create.mockResolvedValue(reply(insights));
    const analysed = await agent
      .post(`/api/versions/${version.id}/analysis`)
      .expect(200);

    const res = await agent
      .put(`/api/versions/${version.id}`)
      .send({
        ...newVersion,
        title: 'Renamed',
        updatedAt: analysed.body.version.updatedAt,
      })
      .expect(200);

    expect(res.body.version).toMatchObject({
      title: 'Renamed',
      analysis: null,
    });
  });

  it('rejects a save based on an outdated copy instead of overwriting', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent);
    const save = (title) =>
      agent
        .put(`/api/versions/${version.id}`)
        .send({ ...newVersion, title, updatedAt: version.updatedAt });

    await save('Saved in tab one').expect(200);
    const stale = await save('Saved in tab two');
    const read = await agent.get(`/api/versions/${version.id}`);

    expect(stale.status).toBe(409);
    expect(stale.body.error.code).toBe('VERSION_CHANGED');
    expect(read.body.version.title).toBe('Saved in tab one');
  });

  it('rejects a job description too long to analyse in full', async () => {
    const agent = await signedInUser();

    const res = await agent.post('/api/versions').send({
      ...newVersion,
      jobDescription: 'x'.repeat(MAX_JOB_DESCRIPTION_CHARS + 1),
    });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/jobDescription/);
  });

  it('refuses to analyse without a job description', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent, {
      ...newVersion,
      jobDescription: null,
    });

    const res = await agent.post(`/api/versions/${version.id}/analysis`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('JOB_DESCRIPTION_REQUIRED');
    expect(create).not.toHaveBeenCalled();
  });

  it('does not save an analysis if the version changed meanwhile', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent);
    create.mockImplementation(async () => {
      await agent
        .put(`/api/versions/${version.id}`)
        .send({
          ...newVersion,
          title: 'Edited during analysis',
          updatedAt: version.updatedAt,
        })
        .expect(200);
      return reply(insights);
    });

    const res = await agent.post(`/api/versions/${version.id}/analysis`);
    const read = await agent.get(`/api/versions/${version.id}`);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('VERSION_CHANGED');
    expect(read.body.version.analysis).toBeNull();
  });

  it('deletes a version', async () => {
    const agent = await signedInUser();
    const version = await createdVersion(agent);

    await agent.delete(`/api/versions/${version.id}`).expect(204);

    await agent.get(`/api/versions/${version.id}`).expect(404);
  });

  it(`caps each user at ${MAX_VERSIONS_PER_USER} versions`, async () => {
    const agent = await signedInUser();
    for (let i = 0; i < MAX_VERSIONS_PER_USER; i += 1) {
      await createdVersion(agent);
    }

    const res = await agent.post('/api/versions').send(newVersion);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('VERSION_LIMIT');
  });

  it("never lets user B see or change user A's version", async () => {
    const userA = await signedInUser();
    const userB = await signedInUser();
    const version = await createdVersion(userA);
    const path = `/api/versions/${version.id}`;

    const list = await userB.get('/api/versions').expect(200);
    expect(list.body.versions).toEqual([]);
    await userB.get(path).expect(404);
    await userB
      .put(path)
      .send({ ...newVersion, updatedAt: version.updatedAt })
      .expect(404);
    await userB.post(`${path}/analysis`).expect(404);
    await userB.delete(path).expect(404);

    const stillThere = await userA.get(path).expect(200);
    expect(stillThere.body.version).toEqual(version);
    expect(create).not.toHaveBeenCalled();
  });
});
