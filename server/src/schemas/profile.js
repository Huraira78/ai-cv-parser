import { z } from 'zod';

// The single Profile shape: request validation, CvVersion.content and (via z.toJSONSchema) the Groq schema.
// It only uses Groq strict-mode features: every key required, optional values as nullable strings and
// no length keywords. The 100 kB JSON body limit bounds request size instead.
const text = z.string().trim();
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
      institution: text,
      degree: optionalText,
      field: optionalText,
      startDate: optionalText,
      endDate: optionalText,
      details: optionalText,
    }),
  ),
  experience: z.array(
    z.object({
      title: text,
      company: text,
      location: optionalText,
      startDate: optionalText,
      endDate: optionalText,
      highlights: textList,
    }),
  ),
  projects: z.array(
    z.object({
      name: text,
      description: optionalText,
      technologies: textList,
      link: optionalText,
    }),
  ),
});
