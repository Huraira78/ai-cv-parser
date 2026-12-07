# AI CV Parser

A web app where you create an account, build a reusable career profile, upload a CV (PDF or DOCX),
review the extracted data, get an AI analysis and an ATS readiness score against a job description,
and save CV versions tailored to different jobs.

Live: https://ai-cv-parser-app.vercel.app

## Stack

- **client/**: React 19 + Vite, React Router
- **server/**: Node.js 22 + Express 5 (ES modules), MongoDB Atlas via Mongoose, Groq API
- **Tests**: Vitest + Supertest, with an in-memory MongoDB (mongodb-memory-server); tests never touch Atlas

## Local setup

Requires Node.js 22 (`nvm use` reads `.nvmrc`).

```sh
npm ci --prefix server
npm ci --prefix client
cp server/.env.example server/.env   # then fill in the values below
```

| Variable       | What it is                                | How to get it                          |
| -------------- | ----------------------------------------- | -------------------------------------- |
| `MONGODB_URI`  | MongoDB connection string                 | MongoDB Atlas → Connect → Drivers      |
| `JWT_SECRET`   | Signs session cookies (at least 32 chars) | `openssl rand -base64 48`              |
| `GROQ_API_KEY` | Groq API key (server only)                | console.groq.com → API Keys            |
| `CLIENT_URL`   | The client's origin, for CORS             | `http://localhost:5173` in development |

The server checks every variable at startup and refuses to start with a clear message if one is missing.

Run both apps in two terminals:

```sh
npm run dev --prefix server   # API on http://localhost:4000
npm run dev --prefix client   # app on http://localhost:5173 (proxies /api to the server)
```

## Checks

```sh
npm run verify   # lint + format check (both apps), server tests, client build
npm test         # server tests only
```

## Deployment (Vercel)

Two Vercel projects deploy from this repository:

| Project            | Root Directory | Production URL                      |
| ------------------ | -------------- | ----------------------------------- |
| `ai-cv-parser-app` | `client`       | https://ai-cv-parser-app.vercel.app |
| `ai-cv-parser-api` | `server`       | https://ai-cv-parser-api.vercel.app |

- The server project runs `src/app.js` as one Express function (`server/vercel.json`) and needs
  `MONGODB_URI`, `JWT_SECRET`, `GROQ_API_KEY` and `CLIENT_URL` (the client URL above). The client needs none.
- The client rewrites `/api/*` to the server (`client/vercel.json`), so the browser only talks to the
  client domain and the session cookie stays first-party. Client previews also call the production
  API and database.
- With the GitHub repository connected, every pull request gets a preview and every merge to `main`
  deploys production. Check a deployment with `curl https://ai-cv-parser-app.vercel.app/api/health`.

## API

| Method | Path                         | Auth | Result                                                                             |
| ------ | ---------------------------- | ---- | ---------------------------------------------------------------------------------- |
| GET    | `/api/health`                |      | 200 `{ status: 'ok' }`                                                             |
| POST   | `/api/auth/signup`           |      | 201 `{ user }` + session cookie; 409 if taken                                      |
| POST   | `/api/auth/login`            |      | 200 `{ user }` + session cookie; 401                                               |
| POST   | `/api/auth/logout`           |      | 204, cookie cleared                                                                |
| GET    | `/api/auth/me`               | yes  | 200 `{ user }`; 401 without a valid cookie                                         |
| GET    | `/api/profile`               | yes  | 200 `{ profile }` (`null` until saved)                                             |
| PUT    | `/api/profile`               | yes  | 200 `{ profile }`; creates or replaces it                                          |
| DELETE | `/api/profile`               | yes  | 204                                                                                |
| POST   | `/api/cv/upload`             | yes  | multipart field `file` (PDF/DOCX ≤ 2 MB) → 200 `{ profile, truncated }`, unsaved   |
| POST   | `/api/analysis`              | yes  | `{ content, jobDescription }` → 200 `{ analysis }`, nothing stored                 |
| POST   | `/api/analysis/apply`        | yes  | `{ content, jobDescription, suggestions }` → 200 `{ content }`, nothing stored     |
| GET    | `/api/versions`              | yes  | 200 `{ versions }`: `{ id, title, targetRole, atsScore, updatedAt }`, newest first |
| POST   | `/api/versions`              | yes  | `{ title, targetRole, jobDescription, content }` → 201 `{ version }`; 409 at 20    |
| GET    | `/api/versions/:id`          | yes  | 200 `{ version }`; 404 if missing or another user's                                |
| PUT    | `/api/versions/:id`          | yes  | POST body + loaded `updatedAt` → 200 `{ version }`; 409 if changed since           |
| DELETE | `/api/versions/:id`          | yes  | 204                                                                                |
| POST   | `/api/versions/:id/analysis` | yes  | analyses the saved version → 200 `{ version }`; 409 if edited meanwhile            |

`analysis` is `{ atsScore, breakdown, missingKeywords, suggestions }`. The ATS readiness score
(a heuristic, not a hiring prediction) is computed in code from the skills and keywords the model
extracts from the job: keyword alignment 50, relevant skills 30, sections and formatting 20.
`apply` rewrites the CV with the suggestions the user ticked (at most 8, each up to 500
characters). The model may only rephrase, reorder and highlight: a rewrite that drops or adds
entries or numbers is rejected and retried once, and names, contact details, employers, titles,
dates, degrees and links are copied back from the original in code. Skills it adds must already
appear somewhere in the CV. The client shows the result in the editable form, and "Download PDF"
prints a clean A4 CV through the browser's "Save as PDF" (no PDF library).
Limits: AI routes (upload, both analyses and apply) allow 20 requests per user and 60 per IP per hour;
requests rejected with a 4xx do not count against the per-user limit. Signups allow 10 per IP per
hour, logins 20 per IP per 15 minutes. Job descriptions are capped at 8,000 characters and request
bodies at 50 kB. When MongoDB is unreachable the API answers 503 `DB_UNAVAILABLE` within about
5 seconds; on Vercel, Atlas Network Access must allow Vercel (0.0.0.0/0 or the Vercel integration).

Upload errors: 400 `NO_FILE`, 413 `FILE_TOO_LARGE`, 415 `UNSUPPORTED_FILE_TYPE`,
422 `UNREADABLE_FILE` / `TEXT_TOO_SHORT` (scanned file, needs OCR), 502 `AI_INVALID_OUTPUT`,
503 `AI_UNAVAILABLE`, 429 `RATE_LIMITED`.

Errors always look like `{ "error": { "code": "...", "message": "..." } }`.
