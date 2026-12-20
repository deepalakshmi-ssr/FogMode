# Fog Mode — Intelligent Journey Protection System

A ready-to-run full-stack demo for monitoring two-leg train journeys, estimating missed-connection risk, and exploring alternative actions.

## Stack
- Next.js 15 App Router + React 19 + TypeScript
- Tailwind CSS
- Next.js API Routes
- SQLite database powered by **sql.js (WebAssembly)** — no native C++ build tools required
- Zod request validation

## Requirements
- Node.js 20.9+ (Node.js 22 LTS recommended)
- npm

## Run locally
1. Extract the ZIP.
2. Open the `fog-mode` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open http://localhost:3000

To create a production build:

```bash
npm run build
npm start
```

## Features
- Journey dashboard with seeded demo journeys
- Add and remove journeys
- Connection buffer and delay risk scoring
- Delay simulator with instant risk recalculation
- Suggested alternative planning prompts
- SQLite persistence in `data/fogmode.sqlite`

## Important data note
This is a working prototype. Train names, delays, and connection details are user-entered or demo data. It does **not** connect to live railway feeds, validate train schedules, guarantee alternative availability, or send real notifications. Verify real travel decisions with the railway operator.

## GitHub and deployment
- Push the project folder to a GitHub repository.
- For Vercel, import the repository and deploy.
- **SQLite persistence note:** Vercel serverless filesystems are ephemeral. For persistent production data, migrate the database to a hosted database (for example, Turso/libSQL or AWS RDS) before relying on saved journeys across deployments. Local development stores the SQLite file in `data/`.

## Troubleshooting
- If `npm install` fails, confirm `node -v` is 20.9 or newer.
- This project uses `sql.js` WebAssembly rather than `better-sqlite3`, avoiding the native `node-gyp`/Visual Studio C++ compilation problem encountered by the earlier version.
- If Windows reports a file-lock cleanup warning, close any running Next.js server and VS Code terminals, then retry.
