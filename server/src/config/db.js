import mongoose from 'mongoose';
import { env } from './env.js';

let connection;

/** Connects to MongoDB once per process; warm serverless invocations reuse the cached promise. */
export function connectDb() {
  // Tests open their own in-memory connection before the app needs one.
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return Promise.resolve();
  }
  connection ??= mongoose.connect(env.MONGODB_URI).catch((err) => {
    connection = undefined; // let the next request retry instead of caching the failure
    throw err;
  });
  return connection;
}

/** Route middleware: placed after cheap checks so rejected requests never open a connection. */
export async function withDb(req, res, next) {
  await connectDb();
  next();
}
