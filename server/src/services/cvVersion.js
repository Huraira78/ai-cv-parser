import {
  ERRORS,
  MAX_VERSIONS_PER_USER,
  MIN_JOB_DESCRIPTION_CHARS,
} from '../config/constants.js';
import { AppError } from '../middleware/errorHandler.js';
import * as versions from '../repositories/cvVersion.js';
import { analyzeCv } from './analysis.js';

// Explicit picks, so internal fields (userId, __v) never reach the client.
const toSummary = ({ _id, title, targetRole, analysis, updatedAt }) => ({
  id: String(_id),
  title,
  targetRole,
  atsScore: analysis?.atsScore ?? null,
  updatedAt,
});

const toVersion = (version) => ({
  id: String(version._id),
  title: version.title,
  targetRole: version.targetRole,
  jobDescription: version.jobDescription,
  content: version.content,
  analysis: version.analysis,
  updatedAt: version.updatedAt,
});

function foundVersion(version) {
  if (!version) throw new AppError(ERRORS.NOT_FOUND);
  return toVersion(version);
}

/** Lists the user's CV versions, most recently updated first. */
export async function listVersions(userId) {
  return (await versions.listVersions(userId)).map(toSummary);
}

/** Creates a CV version for the user, up to MAX_VERSIONS_PER_USER. */
export async function createVersion(userId, fields) {
  // simplification: count-then-insert is not atomic, so parallel creates can pass the cap by a
  // few; upgrade to a per-user counter with a conditional $inc if the cap must be exact.
  if ((await versions.countVersions(userId)) >= MAX_VERSIONS_PER_USER) {
    throw new AppError(ERRORS.VERSION_LIMIT);
  }
  return toVersion(await versions.createVersion(userId, fields));
}

/** Returns one of the user's versions; another user's id is NOT_FOUND. */
export async function getVersion(userId, id) {
  return foundVersion(await versions.findVersion(userId, id));
}

// Writes only if nobody changed the version since `updatedAt`: NOT_FOUND if it is missing
// (or another user's), VERSION_CHANGED if it was edited or analysed in the meantime.
async function updateIfUnchanged(userId, id, updatedAt, fields) {
  const updated = await versions.updateVersion(userId, id, updatedAt, fields);
  if (updated) return toVersion(updated);
  await getVersion(userId, id);
  throw new AppError(ERRORS.VERSION_CHANGED);
}

/**
 * Replaces a version's fields if it is unchanged since the `updatedAt` the client loaded.
 * The saved analysis is cleared because it no longer matches.
 */
export function updateVersion(userId, id, { updatedAt, ...fields }) {
  return updateIfUnchanged(userId, id, new Date(updatedAt), {
    ...fields,
    analysis: null,
  });
}

/** Deletes one of the user's versions. */
export async function deleteVersion(userId, id) {
  if (!(await versions.deleteVersion(userId, id))) {
    throw new AppError(ERRORS.NOT_FOUND);
  }
}

/**
 * Analyses the saved version against its job description and stores the result. Fails with
 * VERSION_CHANGED if the version was edited while the analysis ran, so it never goes stale.
 */
export async function analyzeVersion(userId, id) {
  const version = await getVersion(userId, id);
  const jobDescription = version.jobDescription ?? '';
  if (jobDescription.length < MIN_JOB_DESCRIPTION_CHARS) {
    throw new AppError(ERRORS.JOB_DESCRIPTION_REQUIRED);
  }
  const analysis = await analyzeCv(version.content, jobDescription);
  return updateIfUnchanged(userId, id, version.updatedAt, { analysis });
}
