import { GENERIC_ERROR, NETWORK_ERROR } from '../constants/labels.js';
import {
  API_BASE,
  HTTP_NO_CONTENT,
  NETWORK_ERROR_CODE,
} from '../constants/routes.js';

/** An API failure with the server's error code and HTTP status (0 when the network failed). */
export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/** The only place that calls fetch: sends JSON to the API and throws ApiError on failure. */
export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(NETWORK_ERROR, NETWORK_ERROR_CODE, 0);
  }
  if (response.status === HTTP_NO_CONTENT) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    // A non-JSON body (e.g. an HTML fallback page) is a failure, never a result.
    const { message = GENERIC_ERROR, code } = data?.error ?? {};
    throw new ApiError(message, code, response.status);
  }
  return data;
}
