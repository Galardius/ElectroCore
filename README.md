# MECHANIX

MECHANIX is a Hebrew RTL maintenance workspace for equipment, schedules, inspection forms, troubleshooting and contacts. One React and TypeScript application serves desktop and mobile. Drafts, records and preferences stay in browser storage. Tab coordination does not sync devices.

## Getting started

Use Node.js 22.24.0 (see `.node-version`) and Bun 1.4.5 (see `package.json`). Run `bun install --frozen-lockfile` from the repository root. For interactive development, `bun run dev` starts Vite on port 3000 and listens on all interfaces.

## Change workflow

1. Locate the owning module below and follow [AGENTS.md](AGENTS.md) for scope and verification.
2. Keep both layouts on the same data and state. Follow [RESPONSIVE.md](RESPONSIVE.md) for layout changes.
3. Run the applicable checks. The build creates `dist/` and generates `dist/sw.js` from the final assets. Report browser and print coverage separately.

| Area | Starting point |
| --- | --- |
| Application | `src/main.tsx` → `src/app/App.tsx` → `src/mobile/MobileApp.tsx` |
| Workspace | `src/mobile/mobileShell.ts` for markup, `mobileController.ts` for behavior, `ScheduleBoard.tsx` for the calendar |
| Data | `src/data/` → `src/domain/validateData.ts` and `src/mobile/mobileDataBuilder.ts` |
| Copy and styles | `src/content/ui.he.json`, `src/styles/` and responsive CSS in `src/mobile/` |
| Offline support | `src/pwa/install.ts`, `src/pwa/worker.js` and `scripts/build-worker.mjs` |

## Release and compatibility

A push to `origin/main` triggers Cloudflare Workers Builds. The SPA fallback in `wrangler.jsonc` serves the same application at `/`, `/mobile` and `/mobile/`.

Use MECHANIX for product copy. The repository, Cloudflare Worker, agent skill and browser protocols retain legacy identifiers for compatibility. Changing storage keys, Web Locks, cache prefixes or worker messages requires a coordinated migration across installed versions.
