import { User } from '../models/User.js';

export function emailExists(email) {
  return User.exists({ email });
}

export async function createUser({ email, passwordHash }) {
  const user = await User.create({ email, passwordHash });
  return user.toObject();
}

// The only query that loads passwordHash, and only for login.
export function findUserWithPasswordByEmail(email) {
  return User.findOne({ email }).select('+passwordHash').lean();
}

export function findUserById(userId) {
  return User.findById(userId).lean();
}
