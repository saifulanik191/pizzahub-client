<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Commands

- `npm install` if `node_modules/` is missing (it's gitignored; `package-lock.json` is also gitignored per-machine, so installs aren't reproducible across clones).
- `npm run dev` (Turbopack), `npm run build`, `npm run lint` (flat-config ESLint).
- There are **no tests and no typecheck script** — verification is `npm run lint` then `npm run build`.

## Architecture

- Single Next.js 16 App Router app under `src/` (package name `a8-ts` is misleading — it's plain JS, no TypeScript). Path alias `@/*` → `src/*` (jsconfig.json).
- This repo is the **frontend only**. CRUD calls hit a separate API server at `NEXT_PUBLIC_SERVER_URL` (fallback `http://localhost:8000`) with `Authorization: Bearer <jwt>`. Most pages throw during render if that server isn't running. Exception: `src/app/get-data/[id]/page.jsx` hardcodes `http://localhost:8000`, ignoring the env var.
- Auth is **better-auth** (MongoDB adapter + JWT plugin):
  - server config: `src/app/lib/auth.js` (constructs `MongoClient` at import time — app crashes without `MONGODB_URI`)
  - client: `src/app/lib/auth-client.js`; handlers: `src/app/api/auth/[...all]/route.js`
  - fetch tokens with `getTokenFromServer()` in server components, `getTokenFromClient()` on the client; pass as a Bearer header.
- Route protection lives in `src/proxy.js` (Next 16's middleware-style `proxy()` + `config.matcher`), redirecting unauthenticated users to `/login` for `/add-group`, `/groups/*`, `/my-groups`, `/protected`. New protected routes must be added to that matcher.

## Environment

- Copy `env-example` → `.env`: `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `NEXT_PUBLIC_SERVER_URL`.
- `env-example` is incomplete: `src/app/lib/auth.js` also reads `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` for Google sign-in (optional — app runs without them, but that provider fails).

## Toolchain quirks

- React Compiler is enabled (`reactCompiler: true` in next.config.mjs) — components must stay compiler-compatible (no mutable globals / side effects during render).
- Tailwind v4 with **no config file**: CSS is loaded via the `@tailwindcss/turbopack` rule in next.config.mjs; don't add `tailwind.config.*`.
- The generated block at the top of this file is managed by `next dev` — keep it and add repo notes below it.
