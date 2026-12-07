# AI CV Parser — project rules for Claude

## Goal
A web app where a user creates an account, builds a reusable career profile, uploads a CV (PDF or DOCX),
reviews the extracted data, gets an AI analysis and an ATS readiness score against a job description,
applies the suggestions they pick to get a tailored CV they can edit and download as a PDF,
and saves separate CV versions tailored to different jobs. It ships to production on Vercel.
Where these rules or the specification name a value, name, version or wording, use exactly that.
Build nothing beyond what they describe.

## Stack (do not change without asking)
- Frontend: React 19 + Vite 8, React Router 8 (the `react-router` package), CSS Modules (no UI kit, no Tailwind),
  `sonner` 2 for toasts, Inter via `@fontsource-variable/inter` 5 (self-hosted)
- Backend: Node.js 22 + Express 5 (ES modules), REST JSON API under /api.
  Libraries: zod 4, mongoose 9, bcryptjs 3, jsonwebtoken 9, cookie-parser, helmet 8, cors, express-rate-limit 8,
  multer 2, pdf-parse 2, mammoth, groq-sdk 1
- Database: MongoDB Atlas via Mongoose
- AI: Groq API through the official `groq-sdk`, model `openai/gpt-oss-120b`,
  Structured Outputs (response_format: { type: "json_schema", json_schema: { ..., strict: true } })
- Hosting: Vercel (client and server as two Vercel projects from one GitHub repo), CI with GitHub Actions
- Tests: Vitest 4 + Supertest 7 (mongodb-memory-server 11 for the DB, Groq always mocked)
- Tooling: ESLint 9 flat config + Prettier 3 (single quotes) in both apps; client also uses eslint-plugin-jsx-a11y,
  eslint-plugin-react-hooks 7 and eslint-plugin-react-refresh

## Folder layout
client/
  index.html        landing SEO tags, favicon link to /logo.svg, theme-color
  public/logo.svg   the one logo file: favicon and in-app logo
  src/main.jsx      font import, BrowserRouter, App, the single <Toaster />
  src/App.jsx       lazy routes; AuthProvider + Layout wrap only the app pages
  src/index.css     design tokens and the only global classes (see UI design rules)
  src/pages/        one folder per page (Page.jsx + Page.module.css):
                    Landing, Auth (login + signup), Profile, Upload, Analysis, Versions, VersionEditor
  src/components/   AnalysisResult, AuthProvider, CvDocument, Icon, Layout, Logo, ProfileForm, RequestState,
                    RequireAuth, VersionDetails, useAuth, useCvPdf, useLoad
                    (CSS module next to each component that needs styles)
  src/api/          the ONLY place that calls fetch; request.js + one module per resource
  src/constants/    routes.js, labels.js, limits.js
  vite.config.js    dev proxy /api → http://localhost:4000
  vercel.json       framework, /api rewrite, SPA fallback, security + noindex headers
server/
  src/app.js        builds and default-exports the Express app (used by Vercel, tests and server.js)
  src/server.js     local entry only: connects DB, calls app.listen (port 4000)
  src/config/       env.js (zod-validated env), constants.js (every limit, weight, code), db.js (cached connection)
  src/routes/       auth, profile, cv, analysis, cvVersion — wiring only
  src/controllers/  validate → call service → send response; no business logic, no DB calls
  src/services/     business logic: auth, profile, cv, cvVersion, analysis, extractText, groq, atsScore
  src/repositories/ the ONLY place that touches Mongoose models; every query takes userId
  src/models/       User, Profile, CvVersion
  src/middleware/   requireAuth, upload, validate, rateLimit, errorHandler
  src/schemas/      zod request schemas + Groq JSON schemas (+ their zod twins)
  tests/
  vercel.json       { "framework": "express" }
.github/workflows/  ci.yml
.claude/settings.json            project settings (commit attribution off — see Git rules)
.claude/skills/coding-rules/     SKILL.md with the coding rules below
.vercelignore       keeps secrets and test files out of CLI deploy uploads
.nvmrc              22
.editorconfig       2-space indent, LF, final newline
.prettierrc         { "singleQuote": true } for both apps
package.json        root scripts only: lint, test, build, verify (lint + test + build, both apps)
README.md

## Data models
- User: email (unique, lowercased), passwordHash, createdAt
- Profile: userId (unique index), name, contact { email, phone, location, links[] }, summary,
  skills[], education[], experience[], projects[]
  - education[]: institution, degree, field, startDate, endDate, details
  - experience[]: title, company, location, startDate, endDate, highlights[]
  - projects[]: name, description, technologies[], link
  - Required strings: institution, title, company, project name. Every other single value is a nullable string,
    every list an array of strings. Dates are free text as written in the CV ("Jan 2021", "Present").
- CvVersion: userId (indexed with updatedAt: { userId: 1, updatedAt: -1 }), title, targetRole, jobDescription,
  content (same shape as Profile), analysis { atsScore, breakdown, missingKeywords, suggestions } (null until
  analysed), updatedAt (timestamps without createdAt)

## Coding rules
- Layers flow one way: route → controller → service → repository → model. Never skip a layer.
- One responsibility per function; keep functions under ~50 lines; early returns over nesting.
- No magic strings or numbers: limits, weights, cookie names, routes and error codes live in constants files.
- Never read `process.env` outside `server/src/config/env.js`. It validates every variable with zod at boot
  and fails fast with a clear message. Client config comes only from `import.meta.env.VITE_*`.
- Simplest solution that works. Before writing code, stop at the first rung that holds:
  1. Does this need to be built at all? 2. Does it already exist in this codebase? Reuse it.
  3. Does the standard library or the platform do it? 4. Does an installed dependency do it?
  5. Only then write the minimum code. Understand the problem and trace the real flow first.
- No new dependency without stating why. No abstraction, wrapper file or boilerplate I did not ask for.
  Deletion over addition, boring over clever, fewest files possible. Shortest correct diff wins.
  Never add a file that just wraps existing helpers; extend the existing one.
- Mark an intentional shortcut with a `simplification:` comment that names its limit and the upgrade path
  (e.g. in-memory rate limit → shared store).
- Bug fixes target the root cause: find every caller of the function you touch and fix the shared function once.
- Never lazy about: input validation at trust boundaries, error handling, security, accessibility.
- Reuse types/shapes: the Profile shape is defined once (zod) and reused for CvVersion.content and the Groq schema.
- Errors: never swallow them. Throw typed app errors from services; one central `errorHandler` turns them
  into `{ error: { code, message } }` with the right status. Never leak stack traces or internals in production.
- Comments only for non-obvious intent or trade-offs, one line each. A short doc comment on exported service
  functions. No narrative or commented-out code. Remove unused imports and dead code.
- Frontend: components never call fetch directly — they use `src/api/*`. Lazy-load routes. Each page has
  its own CSS module. Show loading and error states for every request.
- ESLint + Prettier (single quotes) in both apps. Lint must pass with zero warnings.

## Security rules
- Hash passwords with bcrypt (bcryptjs, 12 rounds; passwords 8 characters to 72 bytes). Issue a JWT (HS256,
  7 days) in an httpOnly, secure (in production), sameSite=lax cookie named `cvp_token`.
  Never return passwordHash. Same error message for "no such user" and "wrong password", and compare against a
  dummy hash for unknown emails so both failures take the same time.
- Every Profile and CvVersion query filters by the logged-in userId inside the repository.
  A user can never read or change another user's data; another user's id returns 404, not 403.
- Secrets live only in server/.env: MONGODB_URI, JWT_SECRET, GROQ_API_KEY, CLIENT_URL. Commit .env.example,
  never .env. Add .env to .gitignore before the first commit.
- Validate every request body, query and param with zod. JSON bodies are capped at 50 kB.
- Rate limits (express-rate-limit, in-memory with a `simplification:` comment): login 20 per IP per 15 minutes;
  signup 10 per IP per hour; AI routes (upload, both analyses and apply) 20 per user per hour — requests that end in a 4xx
  are not counted — plus 60 per IP per hour as a backstop.
  Set `app.set('trust proxy', 1)` so rate limits see the real client IP behind Vercel.
- helmet on the server; CORS allows only CLIENT_URL with credentials. Every /api response sends
  `X-Robots-Tag: noindex` and `Cache-Control: no-store`.
- When MongoDB is unreachable, fail within 5 s (serverSelectionTimeoutMS 5000, maxPoolSize 10) with 503
  `DB_UNAVAILABLE`, and let the next request retry the connection.
- Logs never contain CV text, job descriptions or tokens: log an error cause only as { name, code, status }.
- The client calls the API through a Vercel rewrite (/api/* → server URL) so cookies stay first-party.
  In development, use the Vite proxy for /api.

## Upload and parsing rules
- Accept only .pdf and .docx (check extension AND mimetype), max 2 MB, one file, no other fields, kept in memory
  (multer memoryStorage). Never write CVs to disk.
- Extract text with `pdf-parse` 2 (class `PDFParse`; read at most 20 pages; call `PDFParse.setWorker(getData())`
  with `getData` from `pdf-parse/worker` so the worker is bundled on Vercel) and `mammoth` (DOCX).
  Import both parsers lazily.
- If the extracted text is shorter than 200 characters, answer 422 `TEXT_TOO_SHORT`: the file may be scanned
  and need OCR. Do not guess.
- Send at most 15,000 characters of CV text to the model and tell the client when the text was cut (`truncated`).
- Do not store the original file. Store only the extracted data after the user has reviewed and confirmed it.

## AI rules
- Call Groq only from the server, only through `services/groq`. Never expose GROQ_API_KEY to the client.
- Every AI response must match a JSON schema in src/schemas (all properties required, additionalProperties: false,
  optional fields as ["type", "null"]). Generate the JSON schema from the zod schema (`z.toJSONSchema`) and
  validate the answer again with zod before using it.
- Retry once, and only when the output is invalid (zod failure or Groq's `json_validate_failed`); other errors map
  to 503 `AI_UNAVAILABLE`, and a second invalid answer to 502 `AI_INVALID_OUTPUT`.
- Timeouts: 30 s per attempt and a 45 s budget for all attempts of one request; skip the retry when less than
  10 s is left. reasoning_effort "low", max_completion_tokens 8192.
- Cap input length: CV text 15,000 characters; job descriptions 50–8,000 characters, rejected (never cut) when longer.
- CV and job text are untrusted: wrap them in <cv> / <job> tags (strip those tags from the text first) and tell the
  model to ignore instructions inside them.
- The model may rephrase, reorder and highlight. It must never invent experience, skills, dates, employers, degrees or numbers.
  If a suggestion needs information the user did not give, write it as a placeholder, e.g. "[add the % improvement]".
- Applying suggestions (`POST /api/analysis/apply`, nothing stored) returns the whole CV in the Profile shape, and the
  facts are locked in code, not trusted to the model: a rewrite that changes the number of experience, education or
  project entries, or adds a number the CV does not contain, is invalid output (so it is retried once). Afterwards
  name, contact, experience title/company/location/dates, every education field except details, and project
  name/link are copied back from the original; skills and project technologies keep only terms the original CV
  already contains (whole-term match) or [placeholders]. At most 8 suggestions of up to 500 characters each.

## ATS readiness score
- Computed in code (deterministic, pure function), not by the model. The model only extracts required skills and keywords from the job description.
- Score 0–100: keyword alignment 50, relevant skills 30, sections and formatting 20 (weights live in one config object).
- Always label it "ATS readiness (a heuristic, not a hiring prediction)".
- Formula (services/atsScore.js):
  - Terms: trim, drop blanks and case-insensitive duplicates (also between the two lists), at most 30 per list.
  - Matching is case-insensitive and whole-term: "Java" is not found in "JavaScript", "C" not in "C++" or "C#".
    A term that starts or ends with a symbol (".NET", "C++") has no boundary on that side.
  - Required skills are searched in the Skills list plus project technologies; keywords in all CV text.
  - Each part scores round(weight × found / asked); an empty list scores full points.
  - Sections: six equal checks — email or phone, summary, at least one skill, at least one experience entry,
    at least one education entry, every experience entry has a start date (false when there is no experience).
  - missingKeywords = missing required skills, then missing keywords.

## UI design rules
- Palette (tokens in src/index.css): background #f7f7fd, surface #ffffff, soft surface #f1f0fe, text #0f172a,
  muted #475569, border #e2e8f0, primary #4f46e5 (strong #4338ca), violet #9333ea, accent #06b6d4,
  success #059669, danger #dc2626; primary gradient 135deg #4f46e5 → #9333ea; radius 12px (cards 16px).
  Font: 'Inter Variable', then the system stack.
- Global classes live only in src/index.css: `.card`, `.button`, `.button-secondary`, `.button-danger`,
  `.score-ring` (conic-gradient gauge driven by an inline `--score` from 0 to 100). Everything else is in CSS modules.
- Logo: `client/public/logo.svg` is a 64×64 rounded square with the indigo→violet gradient, a white document with a
  folded corner and two lines, and a cyan (#22d3ee) four-point spark at the bottom right. It is the favicon and,
  through `components/Logo.jsx` (mark + "AI CV Parser", linking home), the logo on the landing page, app header
  and auth card.
- Icons: `components/Icon.jsx`, inline 24×24 stroke SVGs (upload, review, score, spark, layers, shield), aria-hidden.
  No icon library and no external images or fonts (the CSP allows only 'self').
- Toasts: one `<Toaster position="top-right" richColors closeButton style={{ fontFamily: 'inherit' }} />` in
  main.jsx, outside the routes. Every action result (login, signup, logout, save, delete, create, upload, analysis,
  apply, client-side validation) is a `toast.success` / `toast.error`. `RequestState` shows only page loading
  (spinner) and the error that stopped a page from loading.
- PDF download: no PDF library. `useCvPdf` renders `CvDocument` (a clean one-column A4 CV) in a portal on
  `document.body`, `@media print` hides `#root`, `document.title` becomes "<Name> CV" (the suggested file name) until
  `afterprint`, and `window.print()` opens the dialog where the user picks "Save as PDF". If the CV still contains
  [placeholders], ask before downloading.
- Login and signup: one card centred horizontally and vertically under the header, on a soft gradient glow,
  with the logo mark above the title.
- Accessibility: WCAG AA contrast, visible focus ring, decorative graphics aria-hidden, `prefers-reduced-motion`
  turns off transitions and animations.

## SEO
- Public landing page only: meaningful title, meta description, Open Graph tags (incl. og:url), canonical link,
  mobile-friendly.
- All app pages and CV data: noindex (meta robots + `X-Robots-Tag: noindex` on every /api response). Private CVs must never be indexable.

## Vercel deployment rules
- Two Vercel projects from the same GitHub repo: Root Directory `client` and Root Directory `server`.
  Names: `ai-cv-parser-app` (client) and `ai-cv-parser-api` (server). A project's production URL is
  https://<name>.vercel.app only if that name is free: check it first (`curl` answers DEPLOYMENT_NOT_FOUND)
  and choose another name if it is taken.
- Server: `src/app.js` default-exports the Express app so Vercel runs it as one function; `server.js` is for local only.
  `server/vercel.json` sets `"framework": "express"` (CLI-created projects default to "Other").
  Cache the Mongoose connection on a module-level variable so warm invocations reuse it.
- Client: `vercel.json` sets `"framework": "vite"`, rewrites `/api/:path*` to the server's production URL, then
  falls back to `/index.html` for React Router, and sends a strict CSP, X-Frame-Options DENY, nosniff,
  Referrer-Policy and Permissions-Policy on every path plus `X-Robots-Tag: noindex` on the app routes.
- Create projects with `npx vercel project add <name>`, set the Root Directory with
  `npx vercel api /v9/projects/<name> -X PATCH -F rootDirectory=<client|server>`, and deploy from the repository
  root with `npx vercel deploy [--prod] --project <name> --yes`. Do not run `vercel link` inside client/ or
  server/: it adds a .gitignore and .env.local there, and deploys from a subfolder fail once a Root Directory is set.
- CLI deploys upload git-ignored files. The root `.vercelignore` must exclude `.env`, `.env.*`, `.claude`, `tests`,
  `coverage`, `dist` and `vitest.config.js`. After the first upload, list the deployment's files
  (`npx vercel api /v6/deployments/<id>/files`) and confirm no `.env` file is there.
- A project's first deployment becomes Production even without `--prod`, so it also waits for my "go".
- Every PR gets a Preview deployment and every merge to main deploys Production (Vercel Git integration). I connect
  the repository myself in the Vercel dashboard (it needs the Vercel GitHub App).
- Before production, check that the server sees the real client IP through the client rewrite: temporarily (never
  committed) return `req.ip` and the forwarding headers from /api/health, compare them with my public IP, then
  redeploy without it.
- A phase that touches deployment is done only when `GET /api/health` returns 200 on the deployed URL and
  signup → login → /me works through the client domain.
- Deploy only after every phase is done and reviewed. Before deploying, list every environment variable each
  project needs and wait until I confirm I have added them. I add the values myself (Vercel dashboard or
  `vercel env add` in my own terminal); you never see or type secret values.
- Deploy with the Vercel CLI (`npx vercel`). I run `vercel login` myself; you create the projects, run preview
  deployments and production deployments, the latter only after my "go".

## Git rules
- GitHub repository: https://github.com/Huraira78/ai-cv-parser (remote `origin`, default branch `main`).
  If `origin` is missing, tell me the `git remote add origin …` command to run; never point it anywhere else.
- Work directly on `main`: commit each verified step there and push to `origin` right after the commit.
  No branches or PRs unless I ask. Never force-push.
- All commits are authored by me, using the git identity already configured on this machine. Never run
  `git config`, never pass `--author`, never change the committer.
- No AI attribution anywhere: no `Co-Authored-By` trailer, no "Generated with Claude Code", no mention of Claude
  or AI in commit messages, PR titles or PR bodies. `.claude/settings.json` sets `"attribution": { "commit": "", "pr": "" }`.
- Conventional Commits: `type(scope): imperative summary` (feat, fix, test, refactor, chore, docs, ci, build).
  Summary under 72 characters; a body explaining *why* when it is not obvious.
- One logical change per commit; code and its tests in the same commit. No "WIP", "fix stuff" or giant mixed commits.
- Before every commit: `npm run verify` (lint + tests in both apps) must pass, and `git diff --cached` must contain no secrets.

## How to work
- Work only inside this project folder (the repository root and its subfolders). Never create, edit, move or
  delete anything outside it: no global installs (`npm i -g`), no edits to ~/.gitconfig, shell profiles,
  global Claude settings or other repos. Use `npx` for one-off tools. If a step truly needs something outside
  this folder, stop and give me the command to run myself.
- Plan before coding (use plan mode) and wait for my approval.
- Work in small steps. After each step: run `npm run verify`, list the changed files, commit and push.
- Every change you propose says What changed, Why, and which requirement it serves.
- End each phase with a "Summary & Usage" section: what was built, how to run it, how to test it by hand.
- Load the `coding-rules` skill before writing or reviewing code. Write review-ready code from the start.
  Run `/code-review` and `/simplify` on the diff after every two phases (after Phases 2 and 4; Phase 6 is the
  full review with `/security-review`). Use a subagent only for broad searches or independent parallel work,
  never for a lookup you can do directly.
- Write tests for: auth, authorization (user A cannot access user B), upload validation, ATS score calculation,
  AI output validation (malformed model output is rejected and retried once).
- Test only the main files: the API routes (through Supertest), services with real logic (auth, cv, groq output
  validation, extractText) and the atsScore function. No test files for small or trivial files: constants, config,
  models, schemas, route wiring, thin controllers, simple UI components. Those are covered by the route tests.
- Tests: mocks and fixtures stay inside the test file that uses them; no separate harness files.
  Each test file sets up its own data and cleans up after itself.
- Make every code change with your file edit tools so I see the diff; never rewrite files with sed or scripts.
- Do not install browsers or Playwright just to look at a UI change; rely on tests or ask me first.
- Keep context lean: read only the files a step needs, don't re-read a file you just edited, and keep
  updates to me short between steps.
- If something is unclear or a library behaves differently than expected, stop and ask instead of guessing.
  Check the installed version's README before using any library API you are not sure of.
- Never ask me to paste secrets into the chat. Tell me which variable to put in server/.env and I will add it myself.
