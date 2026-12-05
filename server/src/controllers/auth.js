import {
  AUTH_COOKIE_NAME,
  AUTH_TOKEN_TTL_SECONDS,
} from '../config/constants.js';
import { isProduction } from '../config/env.js';
import * as authService from '../services/auth.js';

// Express 5 ignores maxAge in clearCookie, so the same options serve both calls.
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
  maxAge: AUTH_TOKEN_TTL_SECONDS * 1000,
};

export async function signup(req, res) {
  const { user, token } = await authService.signup(req.valid.body);
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions).status(201).json({ user });
}

export async function login(req, res) {
  const { user, token } = await authService.login(req.valid.body);
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions).json({ user });
}

// simplification: JWTs are stateless, so logout only clears the cookie and a copied token stays
// valid until it expires; upgrade path is a tokenVersion on User checked in requireAuth.
export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions).status(204).end();
}

export async function me(req, res) {
  res.json({ user: await authService.getCurrentUser(req.userId) });
}
