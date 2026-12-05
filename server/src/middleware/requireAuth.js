import { AUTH_COOKIE_NAME, ERRORS } from '../config/constants.js';
import { verifySessionToken } from '../services/auth.js';
import { AppError } from './errorHandler.js';

/** Rejects requests without a valid session cookie and sets req.userId. */
export function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) throw new AppError(ERRORS.UNAUTHENTICATED);
  req.userId = verifySessionToken(token);
  next();
}
