import { Router } from 'express';
import { withDb } from '../config/db.js';
import * as auth from '../controllers/auth.js';
import { authLimiter, signupLimiter } from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, signupSchema } from '../schemas/auth.js';

export const authRouter = Router();

authRouter.post(
  '/signup',
  signupLimiter,
  validate(signupSchema),
  withDb,
  auth.signup,
);
authRouter.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  withDb,
  auth.login,
);
authRouter.post('/logout', auth.logout);
authRouter.get('/me', requireAuth, withDb, auth.me);
