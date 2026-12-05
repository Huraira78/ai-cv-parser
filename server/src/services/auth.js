import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  AUTH_TOKEN_TTL_SECONDS,
  BCRYPT_ROUNDS,
  ERRORS,
  JWT_ALGORITHM,
  MONGO_DUPLICATE_KEY_CODE,
} from '../config/constants.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createUser,
  emailExists,
  findUserById,
  findUserWithPasswordByEmail,
} from '../repositories/user.js';

let dummyHash;

// Unknown emails are still compared against a hash, so both login failures take the same time.
async function getDummyHash() {
  dummyHash ??= await bcrypt.hash('timing-placeholder', BCRYPT_ROUNDS);
  return dummyHash;
}

function toPublicUser(user) {
  return { id: user._id.toString(), email: user.email };
}

function createSession(user) {
  const publicUser = toPublicUser(user);
  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: publicUser.id,
    expiresIn: AUTH_TOKEN_TTL_SECONDS,
    algorithm: JWT_ALGORITHM,
  });
  return { user: publicUser, token };
}

/** Creates an account and returns the public user with a session token. */
export async function signup({ email, password }) {
  if (await emailExists(email)) throw new AppError(ERRORS.EMAIL_TAKEN);
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    return createSession(await createUser({ email, passwordHash }));
  } catch (err) {
    // Two signups for the same email can race past the exists() check.
    if (err.code === MONGO_DUPLICATE_KEY_CODE) {
      throw new AppError(ERRORS.EMAIL_TAKEN);
    }
    throw err;
  }
}

/** Checks credentials and returns the public user with a session token. */
export async function login({ email, password }) {
  const user = await findUserWithPasswordByEmail(email);
  const hash = user?.passwordHash ?? (await getDummyHash());
  const passwordMatches = await bcrypt.compare(password, hash);
  if (!user || !passwordMatches) {
    throw new AppError(ERRORS.INVALID_CREDENTIALS);
  }
  return createSession(user);
}

/** Returns the user id inside a valid session token, or throws UNAUTHENTICATED. */
export function verifySessionToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] })
      .sub;
  } catch {
    throw new AppError(ERRORS.UNAUTHENTICATED);
  }
}

/** Returns the public user, or throws UNAUTHENTICATED if the account no longer exists. */
export async function getCurrentUser(userId) {
  const user = await findUserById(userId);
  if (!user) throw new AppError(ERRORS.UNAUTHENTICATED);
  return toPublicUser(user);
}
