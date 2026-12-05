import { z } from 'zod';
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
} from '../config/constants.js';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address.').max(EMAIL_MAX_LENGTH));

export const signupSchema = z.object({
  email,
  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    )
    .refine(
      (password) => Buffer.byteLength(password) <= PASSWORD_MAX_BYTES,
      `Password must be at most ${PASSWORD_MAX_BYTES} bytes.`,
    ),
});

// Login does not repeat the signup rules, so it reveals nothing about them.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required.'),
});
