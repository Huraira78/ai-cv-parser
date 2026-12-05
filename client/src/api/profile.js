import { API_PATHS } from '../constants/routes.js';
import { request } from './request.js';

export async function getProfile() {
  const { profile } = await request(API_PATHS.profile);
  return profile;
}

export async function saveProfile(profile) {
  const { profile: saved } = await request(API_PATHS.profile, {
    method: 'PUT',
    body: profile,
  });
  return saved;
}

export function deleteProfile() {
  return request(API_PATHS.profile, { method: 'DELETE' });
}
