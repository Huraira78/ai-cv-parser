import { defineConfig } from 'vitest/config';

// Dummy, non-secret values so env.js validates in tests; each test file connects its own in-memory MongoDB.
export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/unused-in-tests',
      JWT_SECRET: 'test-only-jwt-secret-at-least-32-characters',
      GROQ_API_KEY: 'test-only-groq-key',
      CLIENT_URL: 'http://localhost:5173',
    },
  },
});
