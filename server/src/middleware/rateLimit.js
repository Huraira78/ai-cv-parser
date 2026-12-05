import { rateLimit } from 'express-rate-limit';
import { AUTH_RATE_LIMIT, ERRORS } from '../config/constants.js';
import { AppError } from './errorHandler.js';

// simplification: the default store is in memory, so each serverless instance counts separately;
// upgrade to a shared store (e.g. Redis/Upstash) when traffic needs a global limit.
function createLimiter(options) {
  return rateLimit({
    ...options,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => next(new AppError(ERRORS.RATE_LIMITED)),
  });
}

/** Per-IP limit for signup and login, against credential stuffing. */
export const authLimiter = createLimiter(AUTH_RATE_LIMIT);
