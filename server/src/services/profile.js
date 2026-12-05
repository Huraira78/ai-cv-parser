import * as profiles from '../repositories/profile.js';

/** Returns the user's profile, or null if they have not created one yet. */
export function getProfile(userId) {
  return profiles.findProfile(userId);
}

/** Creates or fully replaces the user's profile with already-validated content. */
export function saveProfile(userId, content) {
  return profiles.upsertProfile(userId, content);
}

/** Deletes the user's profile; deleting a missing profile is not an error. */
export async function deleteProfile(userId) {
  await profiles.deleteProfile(userId);
}
