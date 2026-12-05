import * as profileService from '../services/profile.js';

export async function get(req, res) {
  res.json({ profile: await profileService.getProfile(req.userId) });
}

export async function save(req, res) {
  const profile = await profileService.saveProfile(req.userId, req.valid.body);
  res.json({ profile });
}

export async function remove(req, res) {
  await profileService.deleteProfile(req.userId);
  res.status(204).end();
}
