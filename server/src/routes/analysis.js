import { Router } from 'express';
import * as analysis from '../controllers/analysis.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import {
  analysisRequestSchema,
  applyRequestSchema,
} from '../schemas/analysis.js';

export const analysisRouter = Router();

// Stateless: the CV content comes in the body, so no database connection is needed.
analysisRouter.post(
  '/',
  requireAuth,
  validate(analysisRequestSchema),
  aiLimiter,
  analysis.analyze,
);

analysisRouter.post(
  '/apply',
  requireAuth,
  validate(applyRequestSchema),
  aiLimiter,
  analysis.applySuggestions,
);
