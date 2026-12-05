---
name: coding-rules
description: Coding rules for the AI CV Parser project. Use before writing, editing, refactoring or reviewing any code in server/ or client/, and when checking a diff against the project's standards.
---

# Coding rules

Apply every rule below to all code you write, change or review in this project.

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

## Before finishing a change

- Run `npm run verify` from the repository root; it must pass (lint and format in both apps, server tests, client build).
- Check the diff against each rule above and fix any violation before proposing the commit.
