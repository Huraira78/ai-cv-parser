import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import {
  API_RESPONSE_HEADERS,
  ERRORS,
  JSON_BODY_LIMIT,
  ROUTES,
  TRUST_PROXY_HOPS,
} from './config/constants.js';
import { env } from './config/env.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';
import { analysisRouter } from './routes/analysis.js';
import { authRouter } from './routes/auth.js';
import { cvRouter } from './routes/cv.js';
import { versionRouter } from './routes/cvVersion.js';
import { profileRouter } from './routes/profile.js';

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
app.use(ROUTES.auth, authRouter);
app.use(ROUTES.profile, profileRouter);
app.use(ROUTES.cv, cvRouter);
app.use(ROUTES.analysis, analysisRouter);
app.use(ROUTES.versions, versionRouter);

app.use(() => {
  throw new AppError(ERRORS.NOT_FOUND);
});
app.use(errorHandler);

export default app;
