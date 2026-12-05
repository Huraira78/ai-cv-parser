export const ROUTES = {
  health: '/api/health',
  auth: '/api/auth',
  profile: '/api/profile',
  cv: '/api/cv',
  analysis: '/api/analysis',
  versions: '/api/versions',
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
export const AI_RATE_LIMIT = { windowMs: 60 * 60 * 1000, limit: 20 };

const MAX_UPLOAD_MB = 2;
export const UPLOAD = {
  fieldName: 'file',
  maxMb: MAX_UPLOAD_MB,
  maxBytes: MAX_UPLOAD_MB * 1024 * 1024,
  // Extension → the only MIME type accepted with it; both must match.
  types: {
    '.pdf': 'application/pdf',
    '.docx':
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
};

export const MULTER_FILE_TOO_LARGE_CODE = 'LIMIT_FILE_SIZE';
// Bounds PDF extraction work; real CVs are a few pages long.
export const MAX_PDF_PAGES = 20;
// Less text than this usually means a scanned (image-only) CV that needs OCR.
export const MIN_CV_TEXT_CHARS = 200;
// Caps what is sent to the model, bounding cost and latency.
export const MAX_CV_TEXT_CHARS = 15_000;
export const MAX_JOB_TEXT_CHARS = 8_000;
// Shorter job descriptions hold too little to analyse.
export const MIN_JOB_DESCRIPTION_CHARS = 50;
// Caps on model output: terms the score checks, and suggestions shown to the user.
export const MAX_JOB_TERMS = 30;
export const MAX_SUGGESTIONS = 8;

// Bounds stored data per user (each version is capped by the JSON body limit).
export const MAX_VERSIONS_PER_USER = 50;
export const VERSION_TITLE_MAX_CHARS = 120;
export const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

// ATS readiness points out of 100; computed in code (services/atsScore), never by the model.
export const ATS_WEIGHTS = { keywords: 50, skills: 30, sections: 20 };

export const AI = {
  model: 'openai/gpt-oss-120b',
  timeoutMs: 30_000,
  maxAttempts: 2, // the first call plus one retry, for invalid output only
  maxCompletionTokens: 8_192,
  reasoningEffort: 'low',
  // Groq's 400 code when the generated JSON fails the schema; other 400s are setup errors.
  invalidJsonErrorCode: 'json_validate_failed',
};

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
  JOB_DESCRIPTION_REQUIRED: {
    code: 'JOB_DESCRIPTION_REQUIRED',
    status: 400,
    message: 'Add and save the job description before analysing this version.',
  },
  NO_FILE: {
    code: 'NO_FILE',
    status: 400,
    message: 'Choose a PDF or DOCX file to upload.',
  },
  NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Not found.' },
  EMAIL_TAKEN: {
    code: 'EMAIL_TAKEN',
    status: 409,
    message: 'An account with this email already exists.',
  },
  VERSION_LIMIT: {
    code: 'VERSION_LIMIT',
    status: 409,
    message:
      'You have reached the maximum number of CV versions. Delete one first.',
  },
  VERSION_CHANGED: {
    code: 'VERSION_CHANGED',
    status: 409,
    message:
      'This version changed while it was being analysed. Please analyse it again.',
  },
  PAYLOAD_TOO_LARGE: {
    code: 'PAYLOAD_TOO_LARGE',
    status: 413,
    message: 'The request body is too large.',
  },
  FILE_TOO_LARGE: {
    code: 'FILE_TOO_LARGE',
    status: 413,
    message: `The file is larger than ${UPLOAD.maxMb} MB.`,
  },
  UNSUPPORTED_FILE_TYPE: {
    code: 'UNSUPPORTED_FILE_TYPE',
    status: 415,
    message: 'Only PDF and DOCX files are accepted.',
  },
  UNREADABLE_FILE: {
    code: 'UNREADABLE_FILE',
    status: 422,
    message:
      'We could not read this file. Make sure it is a valid PDF or DOCX without a password.',
  },
  TEXT_TOO_SHORT: {
    code: 'TEXT_TOO_SHORT',
    status: 422,
    message:
      'We found little or no text in this file. It may be a scanned image, which needs OCR (text recognition) before it can be parsed.',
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
  AI_INVALID_OUTPUT: {
    code: 'AI_INVALID_OUTPUT',
    status: 502,
    message: 'The AI returned an unusable answer. Please try again.',
  },
  AI_UNAVAILABLE: {
    code: 'AI_UNAVAILABLE',
    status: 503,
    message:
      'The AI service is unavailable right now. Please try again shortly.',
  },
};
