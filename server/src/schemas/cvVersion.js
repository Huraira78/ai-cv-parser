import { z } from 'zod';
import {
  OBJECT_ID_PATTERN,
  VERSION_TITLE_MAX_CHARS,
} from '../config/constants.js';
import { profileSchema } from './profile.js';

// A full version as the client edits it. The analysis is never accepted from the client:
// the server computes and stores it (services/cvVersion.analyzeVersion).
export const versionSchema = z.object({
  title: z.string().trim().min(1, 'is required.').max(VERSION_TITLE_MAX_CHARS),
  targetRole: z.string().trim().max(VERSION_TITLE_MAX_CHARS).nullable(),
  jobDescription: z.string().trim().nullable(),
  content: profileSchema,
});

export const versionParamsSchema = z.object({
  id: z.string().regex(OBJECT_ID_PATTERN, 'is not a valid id.'),
});
