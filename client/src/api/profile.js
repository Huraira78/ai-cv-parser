import { request } from './request.js';

export async function getProfile() {
  const { profile } = await request('/profile');
  return profile;
}

export async function saveProfile(profile) {
  const { profile: saved } = await request('/profile', {
    method: 'PUT',
    body: profile,
  });
  return saved;
}

export function deleteProfile() {
  return request('/profile', { method: 'DELETE' });
}
