import { API_PATHS } from '../constants/routes.js';
import { request } from './request.js';

/** Analyses CV content (Profile shape) against a job description; resolves to the analysis. */
export async function analyzeCv(content, jobDescription) {
  const { analysis } = await request(API_PATHS.analysis, {
    method: 'POST',
    body: { content, jobDescription },
  });
  return analysis;
}

/** Applies chosen suggestions to CV content for a job; resolves to the rewritten, unsaved content. */
export async function applySuggestions(content, jobDescription, suggestions) {
  const { content: tailored } = await request(API_PATHS.analysisApply, {
    method: 'POST',
    body: { content, jobDescription, suggestions },
  });
  return tailored;
}
