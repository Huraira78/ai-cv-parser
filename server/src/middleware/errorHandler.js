import multer from 'multer';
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
  if (err instanceof multer.MulterError) {
    return err.code === 'LIMIT_FILE_SIZE'
      ? new AppError(ERRORS.FILE_TOO_LARGE)
      : new AppError(ERRORS.BAD_REQUEST);
  }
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

/** Central error handler: every error leaves the API as { error: { code, message } }. */
export function errorHandler(err, req, res, _next) {
  const appError = toAppError(err);
  // Server-side failures are logged with their cause; client errors are not.
  if (!appError || appError.status >= 500) console.error(err.cause ?? err);
  const { status, code, message } = appError ?? ERRORS.INTERNAL;
  res.status(status).json({ error: { code, message } });
}
