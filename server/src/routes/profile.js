import { Router } from 'express';
import { withDb } from '../config/db.js';
import * as profile from '../controllers/profile.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { profileSchema } from '../schemas/profile.js';

export const profileRouter = Router();

profileRouter.use(requireAuth);
profileRouter.get('/', withDb, profile.get);
profileRouter.put('/', validate(profileSchema), withDb, profile.save);
profileRouter.delete('/', withDb, profile.remove);
