import { Profile } from '../models/Profile.js';

// Only the profile content leaves the repository, never ids.
const CONTENT_ONLY = '-_id -userId -__v';

export function findProfile(userId) {
  return Profile.findOne({ userId }).select(CONTENT_ONLY).lean();
}

// An upsert copies the filter's userId into a newly created document.
export function upsertProfile(userId, content) {
  return Profile.findOneAndUpdate({ userId }, content, {
    upsert: true,
    returnDocument: 'after',
  })
    .select(CONTENT_ONLY)
    .lean();
}

export function deleteProfile(userId) {
  return Profile.deleteOne({ userId });
}
