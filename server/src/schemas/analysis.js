import { z } from 'zod';
import {
  MAX_JOB_DESCRIPTION_CHARS,
  MAX_SUGGESTION_CHARS,
  MAX_SUGGESTIONS,
  MIN_JOB_DESCRIPTION_CHARS,
} from '../config/constants.js';
import { profileSchema } from './profile.js';

// Shared by analysis requests and CV versions, so a stored job description is never too long
// to analyse in full.
export const jobDescriptionText = z
  .string()
  .trim()
  .max(MAX_JOB_DESCRIPTION_CHARS);

// Request body: the CV content (Profile shape) to check against a pasted job description.
export const analysisRequestSchema = z.object({
  jobDescription: jobDescriptionText.min(
    MIN_JOB_DESCRIPTION_CHARS,
    `must be at least ${MIN_JOB_DESCRIPTION_CHARS} characters.`,
  ),
  content: profileSchema,
});

// Request body for applying chosen suggestions to the same CV and job.
export const applyRequestSchema = analysisRequestSchema.extend({
  suggestions: z
    .array(z.string().trim().min(1).max(MAX_SUGGESTION_CHARS))
    .min(1)
    .max(MAX_SUGGESTIONS),
});

// Groq output (strict JSON schema via z.toJSONSchema): the model only extracts terms from the
// job and writes suggestions; the ATS score itself is computed in code.
const trimmedList = z.array(z.string().trim());
export const jobInsightsSchema = z.object({
  requiredSkills: trimmedList,
  keywords: trimmedList,
  suggestions: trimmedList,
});
