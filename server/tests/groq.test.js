import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AI } from '../src/config/constants.js';
import { profileSchema } from '../src/schemas/profile.js';
import { generateStructured } from '../src/services/groq.js';

const { create, BadRequestError } = vi.hoisted(() => ({
  create: vi.fn(),
  BadRequestError: class extends Error {},
}));

vi.mock('groq-sdk', () => {
  class Groq {
    chat = { completions: { create } };
  }
  Groq.BadRequestError = BadRequestError;
  return { default: Groq };
});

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

  it('treats a Groq 400 as invalid output', async () => {
    create.mockRejectedValue(new BadRequestError('json_validate_failed'));

    await expect(generate()).rejects.toMatchObject({
      code: 'AI_INVALID_OUTPUT',
    });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('reports the service as unavailable on network errors', async () => {
    create.mockRejectedValue(new Error('Connection error.'));

    await expect(generate()).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(create).toHaveBeenCalledTimes(2);
  });
});
