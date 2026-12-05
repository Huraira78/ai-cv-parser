export const ROUTES = {
  health: '/api/health',
  auth: '/api/auth',
  profile: '/api/profile',
};

export const TRUST_PROXY_HOPS = 1;
export const JSON_BODY_LIMIT = '100kb';

export const AUTH_COOKIE_NAME = 'cvp_token';
export const AUTH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
export const JWT_ALGORITHM = 'HS256';
export const BCRYPT_ROUNDS = 12;
// Hash of a public placeholder string, compared for unknown emails so both login failures cost the same.
export const TIMING_DUMMY_HASH =
  '$2b$12$9FbEudVwFWjb25iTWZ0z2uEl1OW5hkT8jCvmhvoI298N316G.Xkga';
export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything after 72 bytes
export const MONGO_DUPLICATE_KEY_CODE = 11000;

export const AUTH_RATE_LIMIT = { windowMs: 15 * 60 * 1000, limit: 20 };

// CV data must never be indexed by search engines or cached by a CDN.
export const API_RESPONSE_HEADERS = {
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store',
};

export const ERRORS = {
  VALIDATION: {
    code: 'VALIDATION_ERROR',
    status: 400,
    message: 'The request is invalid.',
  },
  BAD_REQUEST: {
    code: 'BAD_REQUEST',
    status: 400,
    message: 'The request could not be processed.',
  },
  UNAUTHENTICATED: {
    code: 'UNAUTHENTICATED',
    status: 401,
    message: 'Please log in to continue.',
  },
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    status: 401,
    message: 'Email or password is incorrect.',
  },
  NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Not found.' },
  EMAIL_TAKEN: {
    code: 'EMAIL_TAKEN',
    status: 409,
    message: 'An account with this email already exists.',
  },
  PAYLOAD_TOO_LARGE: {
    code: 'PAYLOAD_TOO_LARGE',
    status: 413,
    message: 'The request body is too large.',
  },
  RATE_LIMITED: {
    code: 'RATE_LIMITED',
    status: 429,
    message: 'Too many requests. Please wait a few minutes and try again.',
  },
  INTERNAL: {
    code: 'INTERNAL_ERROR',
    status: 500,
    message: 'Something went wrong. Please try again.',
  },
};
