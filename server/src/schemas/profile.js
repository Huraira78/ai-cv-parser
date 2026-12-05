import { z } from 'zod';

// The single Profile shape: request validation, CvVersion.content and (via z.toJSONSchema) the Groq schema.
// It only uses Groq strict-mode features: every key required, optional values as nullable strings and
// no length keywords. The 100 kB JSON body limit bounds request size instead.
const text = z.string().trim();
// A refinement, not .min(1), so the generated JSON schema gets no minLength keyword.
const requiredText = text.refine((value) => value.length > 0, 'is required.');
const optionalText = text.nullable();
const textList = z.array(text);

export const profileSchema = z.object({
  name: optionalText,
  summary: optionalText,
  contact: z.object({
    email: optionalText,
    phone: optionalText,
    location: optionalText,
    links: textList,
  }),
  skills: textList,
  education: z.array(
    z.object({
      institution: requiredText,
      degree: optionalText,
      field: optionalText,
      startDate: optionalText,
      endDate: optionalText,
      details: optionalText,
    }),
  ),
  experience: z.array(
    z.object({
      title: requiredText,
      company: requiredText,
      location: optionalText,
      startDate: optionalText,
      endDate: optionalText,
      highlights: textList,
    }),
  ),
  projects: z.array(
    z.object({
      name: requiredText,
      description: optionalText,
      technologies: textList,
      link: optionalText,
    }),
  ),
});
