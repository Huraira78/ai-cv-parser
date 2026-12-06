import { rateLimit } from 'express-rate-limit';
import {
  AI_IP_RATE_LIMIT,
  AI_RATE_LIMIT,
  AUTH_RATE_LIMIT,
  ERRORS,
  SIGNUP_RATE_LIMIT,
} from '../config/constants.js';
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

/** Per-IP limit for login, against credential stuffing. */
export const authLimiter = createLimiter(AUTH_RATE_LIMIT);

/** Per-IP limit for new accounts, which bounds how many AI quotas one machine can get. */
export const signupLimiter = createLimiter(SIGNUP_RATE_LIMIT);

/**
 * Limits for AI routes (bounds Groq cost); place after requireAuth. Per IP across all
 * accounts, and per user, where client errors (4xx, no AI call made) are refunded.
 */
export const aiLimiter = [
  createLimiter(AI_IP_RATE_LIMIT),
  createLimiter({
    ...AI_RATE_LIMIT,
    keyGenerator: (req) => req.userId,
    skipFailedRequests: true,
    requestWasSuccessful: (req, res) =>
      res.statusCode < 400 || res.statusCode >= 500,
  }),
];
