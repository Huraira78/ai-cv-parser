import Groq from 'groq-sdk';
import { z } from 'zod';
import { AI, ERRORS } from '../config/constants.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

// SDK retries are off so our single retry is the only one, keeping worst-case latency bounded.
const client = new Groq({
  apiKey: env.GROQ_API_KEY,
  timeout: AI.timeoutMs,
  maxRetries: 0,
});

function toJsonSchema(schema) {
  const jsonSchema = z.toJSONSchema(schema);
  delete jsonSchema.$schema;
  return jsonSchema;
}

function parseOutput(completion, schema) {
  let json;
  try {
    json = JSON.parse(completion.choices[0]?.message?.content);
  } catch (err) {
    throw new AppError(ERRORS.AI_INVALID_OUTPUT, undefined, { cause: err });
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    throw new AppError(ERRORS.AI_INVALID_OUTPUT, undefined, {
      cause: result.error,
    });
  }
  return result.data;
}

async function callOnce(request, schema) {
  let completion;
  try {
    completion = await client.chat.completions.create(request);
  } catch (err) {
    // A 400 here is Groq rejecting the generated JSON; anything else is the service or network.
    const error =
      err instanceof Groq.BadRequestError
        ? ERRORS.AI_INVALID_OUTPUT
        : ERRORS.AI_UNAVAILABLE;
    throw new AppError(error, undefined, { cause: err });
  }
  return parseOutput(completion, schema);
}

/**
 * Asks the model for JSON matching a zod schema (sent as a strict JSON schema) and returns
 * the zod-validated result. Retries once, then throws AI_INVALID_OUTPUT or AI_UNAVAILABLE.
 */
export async function generateStructured({ name, schema, system, user }) {
  const request = {
    model: AI.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    max_completion_tokens: AI.maxCompletionTokens,
    reasoning_effort: AI.reasoningEffort,
    response_format: {
      type: 'json_schema',
      json_schema: { name, schema: toJsonSchema(schema), strict: true },
    },
  };
  let lastError;
  for (let attempt = 0; attempt < AI.maxAttempts; attempt += 1) {
    try {
      return await callOnce(request, schema);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
