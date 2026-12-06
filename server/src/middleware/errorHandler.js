import { ERRORS } from '../config/constants.js';

/** A known, user-facing error. Services throw these; errorHandler renders them. */
export class AppError extends Error {
  constructor({ code, status, message }, detail, options) {
    super(detail ?? message, options);
    this.code = code;
    this.status = status;
  }
}

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.too.large') {
    return new AppError(ERRORS.PAYLOAD_TOO_LARGE);
  }
  if (err.type === 'entity.parse.failed') {
    return new AppError(
      ERRORS.VALIDATION,
      'The request body is not valid JSON.',
    );
  }
  // Other client errors raised by Express/body-parser (bad charset, aborted request, ...).
  if (err.expose && err.status >= 400 && err.status < 500) {
    return new AppError({ ...ERRORS.BAD_REQUEST, status: err.status });
  }
  return null;
}

/**
 * A log-safe summary of an error's cause: names and codes only. Messages are left out
 * because parser and Groq errors can quote CV text, which is personal data.
 */
export function describeCause(cause) {
  if (!cause) return undefined;
  return {
    name: cause.name,
    code: cause.code ?? cause.error?.error?.code,
    status: cause.status,
  };
}

/** Central error handler: every error leaves the API as { error: { code, message } }. */
export function errorHandler(err, req, res, _next) {
  const appError = toAppError(err);
  const context = {
    method: req.method,
    path: req.originalUrl,
    userId: req.userId,
  };
  if (!appError) {
    console.error(context, err); // an unexpected bug: full error and stack
  } else if (appError.status >= 500 || appError.cause) {
    const cause = describeCause(appError.cause);
    console.warn({ ...context, code: appError.code, cause });
  }
  const { status, code, message } = appError ?? ERRORS.INTERNAL;
  res.status(status).json({ error: { code, message } });
}
