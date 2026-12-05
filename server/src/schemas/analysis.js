import { z } from 'zod';
import { MIN_JOB_DESCRIPTION_CHARS } from '../config/constants.js';
import { profileSchema } from './profile.js';

// Request body: the CV content (Profile shape) to check against a pasted job description.
export const analysisRequestSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(
      MIN_JOB_DESCRIPTION_CHARS,
      `must be at least ${MIN_JOB_DESCRIPTION_CHARS} characters.`,
    ),
  content: profileSchema,
});

// Groq output (strict JSON schema via z.toJSONSchema): the model only extracts terms from the
// job and writes suggestions; the ATS score itself is computed in code.
export const jobInsightsSchema = z.object({
  requiredSkills: z.array(z.string()),
  keywords: z.array(z.string()),
  suggestions: z.array(z.string()),
});
