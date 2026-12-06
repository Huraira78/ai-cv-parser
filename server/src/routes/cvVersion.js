import { Router } from 'express';
import { withDb } from '../config/db.js';
import * as versions from '../controllers/cvVersion.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import {
  versionParamsSchema,
  versionSchema,
  versionUpdateSchema,
} from '../schemas/cvVersion.js';

const withId = validate(versionParamsSchema, 'params');

export const versionRouter = Router();

versionRouter.use(requireAuth);
versionRouter.get('/', withDb, versions.list);
versionRouter.post('/', validate(versionSchema), withDb, versions.create);
versionRouter.get('/:id', withId, withDb, versions.get);
versionRouter.put(
  '/:id',
  withId,
  validate(versionUpdateSchema),
  withDb,
  versions.update,
);
versionRouter.delete('/:id', withId, withDb, versions.remove);
versionRouter.post(
  '/:id/analysis',
  withId,
  aiLimiter,
  withDb,
  versions.analyze,
);
