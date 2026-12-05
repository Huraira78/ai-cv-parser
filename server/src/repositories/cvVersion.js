import { CvVersion } from '../models/CvVersion.js';

// Every query filters by userId, so another user's version is simply not found.
const HIDDEN = '-userId -__v';
const SUMMARY = 'title targetRole analysis.atsScore updatedAt';

export function listVersions(userId) {
  return CvVersion.find({ userId })
    .select(SUMMARY)
    .sort({ updatedAt: -1 })
    .lean();
}

export function countVersions(userId) {
  return CvVersion.countDocuments({ userId });
}

export async function createVersion(userId, fields) {
  const version = await CvVersion.create({ ...fields, userId });
  return version.toObject();
}

export function findVersion(userId, id) {
  return CvVersion.findOne({ _id: id, userId }).select(HIDDEN).lean();
}

export function updateVersion(userId, id, fields) {
  return CvVersion.findOneAndUpdate({ _id: id, userId }, fields, {
    returnDocument: 'after',
  })
    .select(HIDDEN)
    .lean();
}

// Saves only if the version is unchanged since `updatedAt`; returns null otherwise.
export function saveAnalysis(userId, id, updatedAt, analysis) {
  return CvVersion.findOneAndUpdate(
    { _id: id, userId, updatedAt },
    { analysis },
    { returnDocument: 'after' },
  )
    .select(HIDDEN)
    .lean();
}

export async function deleteVersion(userId, id) {
  const { deletedCount } = await CvVersion.deleteOne({ _id: id, userId });
  return deletedCount > 0;
}
