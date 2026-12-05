import { API_PATHS } from '../constants/routes.js';
import { request } from './request.js';

export async function signup(credentials) {
  const { user } = await request(API_PATHS.signup, {
    method: 'POST',
    body: credentials,
  });
  return user;
}

export async function login(credentials) {
  const { user } = await request(API_PATHS.login, {
    method: 'POST',
    body: credentials,
  });
  return user;
}

export function logout() {
  return request(API_PATHS.logout, { method: 'POST' });
}

export async function getMe() {
  const { user } = await request(API_PATHS.me);
  return user;
}
