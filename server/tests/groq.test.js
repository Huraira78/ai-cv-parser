import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AI } from '../src/config/constants.js';
import { profileSchema } from '../src/schemas/profile.js';
import { generateStructured } from '../src/services/groq.js';

const { create } = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock('groq-sdk', () => ({
  default: class Groq {
    chat = { completions: { create } };
  },
}));

// Shaped like groq-sdk's APIError: the parsed response body sits on err.error.
const groqError = (code) =>
  Object.assign(new Error('400 Bad Request'), { error: { error: { code } } });

const validProfile = {
  name: 'Ada Lovelace',
  summary: null,
  contact: { email: null, phone: null, location: null, links: [] },
  skills: ['Mathematics'],
  education: [],
  experience: [],
  projects: [],
};

const reply = (content) => ({ choices: [{ message: { content } }] });

const generate = () =>
  generateStructured({
    name: 'cv_profile',
    schema: profileSchema,
    system: 'Extract the CV.',
    user: '<cv>Ada Lovelace</cv>',
  });

// Groq strict mode: every object lists all its keys as required and allows no others.
function expectStrictCompatible(node) {
  if (Array.isArray(node)) return node.forEach(expectStrictCompatible);
  if (!node || typeof node !== 'object') return;
  if (node.properties) {
    expect(node.required).toEqual(Object.keys(node.properties));
    expect(node.additionalProperties).toBe(false);
  }
  Object.values(node).forEach(expectStrictCompatible);
}

beforeEach(() => {
  create.mockReset();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('generateStructured', () => {
  it('sends a strict JSON schema and returns the validated output', async () => {
    create.mockResolvedValue(reply(JSON.stringify(validProfile)));

    await expect(generate()).resolves.toEqual(validProfile);

    expect(create).toHaveBeenCalledTimes(1);
    const [{ model, response_format }] = create.mock.calls[0];
    expect(model).toBe(AI.model);
    expect(response_format.json_schema.strict).toBe(true);
    expect(response_format.json_schema.schema.$schema).toBeUndefined();
    expectStrictCompatible(response_format.json_schema.schema);
  });

  it('retries once after malformed JSON', async () => {
    create
      .mockResolvedValueOnce(reply('not json'))
      .mockResolvedValueOnce(reply(JSON.stringify(validProfile)));

    await expect(generate()).resolves.toEqual(validProfile);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('rejects output of the wrong shape after one retry', async () => {
    create.mockResolvedValue(
      reply(JSON.stringify({ ...validProfile, skills: 'Maths' })),
    );

    await expect(generate()).rejects.toMatchObject({
      code: 'AI_INVALID_OUTPUT',
    });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('treats a Groq schema-validation 400 as invalid output', async () => {
    create.mockRejectedValue(groqError(AI.invalidJsonErrorCode));

    await expect(generate()).rejects.toMatchObject({
      code: 'AI_INVALID_OUTPUT',
    });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('treats other Groq 400s as the service being unavailable', async () => {
    create.mockRejectedValue(groqError('context_length_exceeded'));

    await expect(generate()).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('fails fast without a retry on network errors', async () => {
    create.mockRejectedValue(new Error('Connection error.'));

    await expect(generate()).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(create).toHaveBeenCalledTimes(1);
  });
});
