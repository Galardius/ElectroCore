# ElectroCore

Adaptive Hebrew RTL maintenance, equipment, A4 inspection forms, troubleshooting guides, and vendor contacts portal built with React, TypeScript, and Vite.

## Commands

Requires Node.js `>=22.19.0` (pinned via `.node-version`) and Bun `1.4.5` (pinned via `packageManager` in `package.json`).

```bash
bun install --frozen-lockfile   # Install locked dependencies (matches CI/Cloudflare)
bun run dev                     # Start local dev server
bun run build                   # Type-check and build production bundle + offline worker
bun run lint                    # Run Oxlint
bun run test                    # Run Node test suite
```

## Project Structure

- `src/app/` — Root application entry (`App.tsx`).
- `src/styles/` — Design tokens (`tokens.css`), fonts (`fonts.css`), shared UI primitives (`primitives.css`), and unified A4 print styles (`print-a4.css`).
- `src/content/` — Hebrew UI copy (`ui.he.json`).
- `src/data/` — Single-source-of-truth JSON domain data (`equipment.json`, `checklists.json`, `schedules.json`, `troubleshooting.json`, `contacts.json`, `mobileCatalog.json`).
- `src/domain/` — TypeScript interfaces (`types.ts`), contact link helpers (`contactLinks.ts`), and runtime JSON validators (`validateData.ts`).
- `src/mobile/` — Unified responsive desktop + mobile workspace (`MobileApp.tsx`, `mobileController.ts`, `mobileDataBuilder.ts`, `mobileData.ts`, `mobileIcons.ts`, `mobileShell.ts`, `mobile.css`, `desktop.css`), backed by `src/data/*.json` with local on-device storage under `electrocore_*` keys.
- `src/pwa/` — Installable offline PWA registration and service worker (`install.ts`, `worker.js`).

## Deployment

Pushes to `origin main` automatically build and deploy via Cloudflare Workers Builds. All routes (`/`, `/mobile`, `/mobile/`) are served by the unified SPA bundle (`wrangler.jsonc` `assets.not_found_handling: "single-page-application"`).
