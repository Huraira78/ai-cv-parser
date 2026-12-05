import { API_PATHS } from '../constants/routes.js';
import { request } from './request.js';

/** Resolves to version summaries: { id, title, targetRole, atsScore, updatedAt }. */
export async function listVersions() {
  const { versions } = await request(API_PATHS.versions);
  return versions;
}

export async function getVersion(id) {
  const { version } = await request(API_PATHS.version(id));
  return version;
}

/** `fields` is { title, targetRole, jobDescription, content }. */
export async function createVersion(fields) {
  const { version } = await request(API_PATHS.versions, {
    method: 'POST',
    body: fields,
  });
  return version;
}

export async function updateVersion(id, fields) {
  const { version } = await request(API_PATHS.version(id), {
    method: 'PUT',
    body: fields,
  });
  return version;
}

export function deleteVersion(id) {
  return request(API_PATHS.version(id), { method: 'DELETE' });
}

/** Analyses the saved version against its job description; resolves to the updated version. */
export async function analyzeVersion(id) {
  const { version } = await request(API_PATHS.versionAnalysis(id), {
    method: 'POST',
  });
  return version;
}
