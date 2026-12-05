import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, signupSchema } from '../schemas/auth.js';

export const authRouter = Router();

authRouter.post('/signup', validate(signupSchema), auth.signup);
authRouter.post('/login', validate(loginSchema), auth.login);
authRouter.post('/logout', auth.logout);
authRouter.get('/me', requireAuth, auth.me);
