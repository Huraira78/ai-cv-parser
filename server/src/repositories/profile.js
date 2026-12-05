import { Profile } from '../models/Profile.js';

// Only the profile content leaves the repository, never ids or timestamps.
const CONTENT_ONLY = '-_id -userId -__v -createdAt -updatedAt';

export function findProfile(userId) {
  return Profile.findOne({ userId }).select(CONTENT_ONLY).lean();
}

export function upsertProfile(userId, content) {
  return Profile.findOneAndUpdate(
    { userId },
    { ...content, userId },
    { upsert: true, returnDocument: 'after', runValidators: true },
  )
    .select(CONTENT_ONLY)
    .lean();
}

export function deleteProfile(userId) {
  return Profile.deleteOne({ userId });
}
