export const ROUTES = {
  health: '/api/health',
};

export const TRUST_PROXY_HOPS = 1;
export const JSON_BODY_LIMIT = '100kb';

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
  NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Not found.' },
  PAYLOAD_TOO_LARGE: {
    code: 'PAYLOAD_TOO_LARGE',
    status: 413,
    message: 'The request body is too large.',
  },
  INTERNAL: {
    code: 'INTERNAL_ERROR',
    status: 500,
    message: 'Something went wrong. Please try again.',
  },
};
