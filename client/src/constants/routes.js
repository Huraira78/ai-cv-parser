export const API_BASE = '/api';
export const HTTP_NO_CONTENT = 204;
export const HTTP_UNAUTHORIZED = 401;
export const NETWORK_ERROR_CODE = 'NETWORK_ERROR';

// API endpoints, relative to API_BASE.
export const API_PATHS = {
  signup: '/auth/signup',
  login: '/auth/login',
  logout: '/auth/logout',
  me: '/auth/me',
  profile: '/profile',
  cvUpload: '/cv/upload',
  analysis: '/analysis',
  versions: '/versions',
  version: (id) => `/versions/${encodeURIComponent(id)}`,
  versionAnalysis: (id) => `/versions/${encodeURIComponent(id)}/analysis`,
};

export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  profile: '/profile',
  upload: '/upload',
  analyze: '/analyze',
  versions: '/versions',
  version: '/versions/:id',
};

export const versionRoute = (id) => `/versions/${encodeURIComponent(id)}`;
