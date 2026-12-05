# AI CV Parser — project rules for Claude

## Goal
A web app where a user creates an account, builds a reusable career profile, uploads a CV (PDF or DOCX),
reviews the extracted data, gets an AI analysis and an ATS readiness score against a job description,
and saves separate CV versions tailored to different jobs. It ships to production on Vercel.

## Stack (do not change without asking)
- Frontend: React + Vite, React Router
- Backend: Node.js 22 + Express (ES modules), REST JSON API under /api
- Database: MongoDB Atlas via Mongoose
- AI: Groq API through the official `groq-sdk`, model `openai/gpt-oss-120b`,
  Structured Outputs (response_format: { type: "json_schema", json_schema: { ..., strict: true } })
- Hosting: Vercel (client and server as two Vercel projects from one GitHub repo), CI with GitHub Actions
- Tests: Vitest + Supertest (mongodb-memory-server for the DB, Groq always mocked)

## Folder layout
client/
  src/pages/        one folder per page (Page.jsx + Page.module.css)
  src/components/   small reusable UI pieces
  src/api/          the ONLY place that calls fetch; one module per resource
  src/constants/    routes, labels, limits
  vercel.json       /api rewrite + SPA fallback
server/
  src/app.js        builds and exports the Express app (used by Vercel, tests and server.js)
  src/server.js     local entry only: connects DB, calls app.listen
  src/config/       env.js (zod-validated env), constants.js (limits, ATS weights, cookie name)
  src/routes/       auth, profile, cv, analysis — wiring only
  src/controllers/  validate → call service → send response; no business logic, no DB calls
  src/services/     business logic: auth, profile, cv, extractText, groq, atsScore
  src/repositories/ the ONLY place that touches Mongoose models; every query takes userId
  src/models/       User, Profile, CvVersion
  src/middleware/   requireAuth, upload, validate, rateLimit, errorHandler
  src/schemas/      zod request schemas + Groq JSON schemas (+ their zod twins)
  tests/
.github/workflows/  ci.yml
.claude/settings.json  project settings (commit attribution off — see Git rules)
.nvmrc              22
.editorconfig       2-space indent, LF, final newline
package.json        root scripts only: verify, lint, test (run both apps)
README.md

## Data models
- User: email (unique, lowercased), passwordHash, createdAt
- Profile: userId (unique index), name, contact { email, phone, location, links[] }, summary,
  skills[], education[], experience[], projects[]
- CvVersion: userId (indexed), title, targetRole, jobDescription, content (same shape as Profile),
  analysis { atsScore, breakdown, missingKeywords, suggestions }, updatedAt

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
- Hash passwords with bcrypt. Issue a JWT in an httpOnly, secure (in production), sameSite=lax cookie.
  Never return passwordHash. Same error message for "no such user" and "wrong password".
- Every Profile and CvVersion query filters by the logged-in userId inside the repository.
  A user can never read or change another user's data; another user's id returns 404, not 403.
- Secrets live only in server/.env: MONGODB_URI, JWT_SECRET, GROQ_API_KEY, CLIENT_URL. Commit .env.example,
  never .env. Add .env to .gitignore before the first commit.
- Validate every request body, query and param with zod. Rate-limit auth and AI routes.
  Set `app.set('trust proxy', 1)` so rate limits see the real client IP behind Vercel.
- helmet on the server; CORS allows only CLIENT_URL with credentials.
- The client calls the API through a Vercel rewrite (/api/* → server URL) so cookies stay first-party.
  In development, use the Vite proxy for /api.

## Upload and parsing rules
- Accept only .pdf and .docx (check extension AND mimetype), max 2 MB, kept in memory (multer memoryStorage).
  Never write CVs to disk.
- Extract text with `pdf-parse` (PDF; check its README, the current major version has a new API) and `mammoth` (DOCX).
- If the extracted text is empty or very short, tell the user the file may be scanned and needs OCR. Do not guess.
- Do not store the original file. Store only the extracted data after the user has reviewed and confirmed it.

## AI rules
- Call Groq only from the server, only through `services/groq`. Never expose GROQ_API_KEY to the client.
- Every AI response must match a JSON schema in src/schemas (all properties required, additionalProperties: false,
  optional fields as ["type", "null"]). Validate it again with zod before saving. On failure, retry once, then return a clear error.
- Set a request timeout and cap input length (truncate the CV/job text to a named constant) to bound cost and latency.
- The model may rephrase, reorder and highlight. It must never invent experience, skills, dates, employers, degrees or numbers.
  If a suggestion needs information the user did not give, write it as a placeholder, e.g. "[add the % improvement]".

## ATS readiness score
- Computed in code (deterministic, pure function), not by the model. The model only extracts required skills and keywords from the job description.
- Score 0–100: keyword alignment 50, relevant skills 30, sections and formatting 20 (weights live in one config object).
- Always label it "ATS readiness (a heuristic, not a hiring prediction)".

## SEO
- Public landing page only: meaningful title, meta description, Open Graph tags, mobile-friendly.
- All app pages and CV data: noindex (meta robots + `X-Robots-Tag: noindex` on every /api response). Private CVs must never be indexable.

## Vercel deployment rules
- Two Vercel projects from the same GitHub repo: Root Directory `client` and Root Directory `server`.
- Server: `src/app.js` default-exports the Express app so Vercel runs it as one function; `server.js` is for local only.
  Cache the Mongoose connection on a module-level variable so warm invocations reuse it.
- Client: `vercel.json` rewrites `/api/(.*)` to the server's production URL, then falls back to `/index.html` for React Router.
- Every PR gets a Preview deployment and every merge to main deploys Production (Vercel Git integration).
- A phase that touches deployment is done only when `GET /api/health` returns 200 on the deployed URL and
  signup → login → /me works through the client domain.
- Deploy only after every phase is done and reviewed. Before deploying, list every environment variable each
  project needs and wait until I confirm I have added them. I add the values myself (Vercel dashboard or
  `vercel env add` in my own terminal); you never see or type secret values.
- Deploy with the Vercel CLI (`npx vercel`). I run `vercel login` myself; you run `vercel link`, preview
  deployments and `vercel --prod`, only after my "go".

## Git rules
- GitHub repository: https://github.com/Huraira78/ai-cv-parser (remote `origin`, default branch `main`).
  If `origin` is missing, tell me the `git remote add origin …` command to run; never point it anywhere else.
  Push phase branches to this repo and open PRs here with `gh pr create --base main`.
- All commits are authored by me, using the git identity already configured on this machine. Never run
  `git config`, never pass `--author`, never change the committer.
- No AI attribution anywhere: no `Co-Authored-By` trailer, no "Generated with Claude Code", no mention of Claude
  or AI in commit messages, PR titles or PR bodies. `.claude/settings.json` sets `"attribution": { "commit": "", "pr": "" }`.
- Conventional Commits: `type(scope): imperative summary` (feat, fix, test, refactor, chore, docs, ci, build).
  Summary under 72 characters; a body explaining *why* when it is not obvious.
- One logical change per commit; code and its tests in the same commit. No "WIP", "fix stuff" or giant mixed commits.
- Work on a branch per phase (`phase-1-auth`, …) and open a PR into main. Never commit to main directly, never force-push,
  never commit or push without my "go".
- Before every commit: `npm run verify` (lint + tests in both apps) must pass, and `git diff --cached` must contain no secrets.

## How to work
- Work only inside this project folder (the repository root and its subfolders). Never create, edit, move or
  delete anything outside it: no global installs (`npm i -g`), no edits to ~/.gitconfig, shell profiles,
  global Claude settings or other repos. Use `npx` for one-off tools. If a step truly needs something outside
  this folder, stop and give me the command to run myself.
- Plan before coding (use plan mode) and wait for my approval.
- Work in small steps. After each step: run `npm run verify`, list the changed files, and propose the commit message.
- Every change you propose says What changed, Why, and which requirement it serves.
- End each phase with a "Summary & Usage" section: what was built, how to run it, how to test it by hand.
- Use the built-in skills: `/code-review` and `/simplify` on the diff before closing each phase, `/security-review`
  in Phase 6. Use a subagent only for broad searches or independent parallel work, never for a lookup you can do directly.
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
