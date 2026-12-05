import { Router } from 'express';
import * as cv from '../controllers/cv.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { uploadCv } from '../middleware/upload.js';

export const cvRouter = Router();

// Parsing stores nothing, so this route needs no database connection.
cvRouter.post('/upload', requireAuth, aiLimiter, uploadCv, cv.upload);
