export const APP_NAME = 'AI CV Parser';
export const LOADING_LABEL = 'Loading…';
export const GENERIC_ERROR = 'Something went wrong. Please try again.';
export const NETWORK_ERROR =
  'Could not reach the server. Check your connection and try again.';

export const pageTitle = (page) => `${page} · ${APP_NAME}`;

export const ATS_LABEL = 'ATS readiness (a heuristic, not a hiring prediction)';
// Keys match the server's analysis.breakdown parts, in display order.
export const BREAKDOWN_LABELS = {
  keywords: 'Keyword alignment',
  skills: 'Relevant skills (in your Skills section)',
  sections: 'Sections and formatting',
};
