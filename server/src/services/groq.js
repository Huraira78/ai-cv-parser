import Groq from 'groq-sdk';
import { z } from 'zod';
import { AI, ERRORS } from '../config/constants.js';
import { env } from '../config/env.js';
import { AppError, describeCause } from '../middleware/errorHandler.js';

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

/**
 * Wraps untrusted text in a <tag> block for a prompt. Every copy of the tag inside is removed,
 * repeating until stable so nested input such as "<</cv>/cv>" cannot rebuild one and break out.
 */
export function wrapUntrusted(tag, text) {
  const tagPattern = new RegExp(`<\\s*/?\\s*${tag}\\s*>`, 'gi');
  let inner = text;
  let previous;
  do {
    previous = inner;
    inner = inner.replace(tagPattern, '');
  } while (inner !== previous);
  return `<${tag}>\n${inner}\n</${tag}>`;
}

function parseOutput(completion, schema) {
  try {
    return schema.parse(JSON.parse(completion.choices[0]?.message?.content));
  } catch (err) {
    throw new AppError(ERRORS.AI_INVALID_OUTPUT, undefined, { cause: err });
  }
}

async function callOnce(request, schema, timeout) {
  const started = Date.now();
  let completion;
  try {
    completion = await client.chat.completions.create(request, { timeout });
  } catch (err) {
    // Groq reports the error body as err.error; only a schema failure means bad model output.
    const invalidJson = err.error?.error?.code === AI.invalidJsonErrorCode;
    const error = invalidJson
      ? ERRORS.AI_INVALID_OUTPUT
      : ERRORS.AI_UNAVAILABLE;
    throw new AppError(error, undefined, { cause: err });
  }
  // Latency and token usage for cost and slowness monitoring; never any content.
  console.info('AI call', {
    name: request.response_format.json_schema.name,
    ms: Date.now() - started,
    usage: completion.usage,
  });
  return parseOutput(completion, schema);
}

/**
 * Asks the model for JSON matching a zod schema (sent as a strict JSON schema) and returns
 * the zod-validated result. Retries invalid output once within one time budget; throws
 * AI_INVALID_OUTPUT or AI_UNAVAILABLE (not retried: a down service would only double the wait).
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
  const deadline = Date.now() + AI.totalBudgetMs;
  for (let attempt = 1; ; attempt += 1) {
    const timeout = Math.min(AI.timeoutMs, deadline - Date.now());
    try {
      return await callOnce(request, schema, timeout);
    } catch (err) {
      const retryable =
        err.code === ERRORS.AI_INVALID_OUTPUT.code &&
        attempt < AI.maxAttempts &&
        deadline - Date.now() >= AI.minRetryMs;
      if (!retryable) throw err;
      // The final failure is logged by errorHandler; earlier ones only here.
      const cause = describeCause(err.cause);
      console.warn('AI attempt failed, retrying', { attempt, cause });
    }
  }
}
