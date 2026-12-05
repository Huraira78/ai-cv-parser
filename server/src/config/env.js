import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z
    .string()
    .regex(
      /^mongodb(\+srv)?:\/\//,
      'must start with mongodb:// or mongodb+srv://',
    ),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  GROQ_API_KEY: z.string().min(1, 'is required'),
  // CORS compares origins exactly, so any trailing slash or path would block every request.
  CLIENT_URL: z.url().transform((url) => new URL(url).origin),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
