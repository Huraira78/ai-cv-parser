import { request } from './request.js';

export async function signup(credentials) {
  const { user } = await request('/auth/signup', {
    method: 'POST',
    body: credentials,
  });
  return user;
}

export async function login(credentials) {
  const { user } = await request('/auth/login', {
    method: 'POST',
    body: credentials,
  });
  return user;
}

export function logout() {
  return request('/auth/logout', { method: 'POST' });
}

export async function getMe() {
  const { user } = await request('/auth/me');
  return user;
}
