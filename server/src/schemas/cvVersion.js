import { z } from 'zod';
import {
  OBJECT_ID_PATTERN,
  VERSION_TITLE_MAX_CHARS,
} from '../config/constants.js';
import { jobDescriptionText } from './analysis.js';
import { profileSchema } from './profile.js';

// Optional text arrives as null or a possibly blank string; it is stored as null when blank.
const blankToNull = (value) => value || null;

// A full version as the client edits it. The analysis is never accepted from the client:
// the server computes and stores it (services/cvVersion.analyzeVersion).
export const versionSchema = z.object({
  title: z.string().trim().min(1, 'is required.').max(VERSION_TITLE_MAX_CHARS),
  targetRole: z
    .string()
    .trim()
    .max(VERSION_TITLE_MAX_CHARS)
    .nullable()
    .transform(blankToNull),
  jobDescription: jobDescriptionText.nullable().transform(blankToNull),
  content: profileSchema,
});

// An update also sends the updatedAt it loaded, so a save never overwrites a newer edit.
export const versionUpdateSchema = versionSchema.extend({
  updatedAt: z.iso.datetime(),
});

export const versionParamsSchema = z.object({
  id: z.string().regex(OBJECT_ID_PATTERN, 'is not a valid id.'),
});
