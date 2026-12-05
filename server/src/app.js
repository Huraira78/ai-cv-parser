import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import {
  API_RESPONSE_HEADERS,
  ERRORS,
  JSON_BODY_LIMIT,
  ROUTES,
  TRUST_PROXY_HOPS,
} from './config/constants.js';
import { env } from './config/env.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';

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

async function withDb(req, res, next) {
  await connectDb();
  next();
}

const app = express();

app.set('trust proxy', TRUST_PROXY_HOPS);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use((req, res, next) => {
  res.set(API_RESPONSE_HEADERS);
  next();
});
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());

app.get(ROUTES.health, (req, res) => {
  res.json({ status: 'ok' });
});
app.use(ROUTES.auth, withDb, authRouter);

app.use(() => {
  throw new AppError(ERRORS.NOT_FOUND);
});
app.use(errorHandler);

export default app;
