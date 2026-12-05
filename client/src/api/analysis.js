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
