# ElectroCore — Global Agent Rules

## 1. Engineering Scope & Language
- Treat this repository strictly as a software engineering project. Never add unsolicited operational reminders, hospital schedule commentary, or clinical advice.
- Use English for all file/folder names, TypeScript code, CSS classes, comments, commit messages, and documentation.
- Keep Hebrew (`dir="rtl"`) user-facing copy in `src/content/` and domain data in `src/data/`.

## 2. Architecture & File Ownership
- **Responsive UI:** Follow [RESPONSIVE.md](RESPONSIVE.md) for shared tokens, control sizes, layout and visual verification.
- **Core:** Single adaptive React + TypeScript + Vite codebase (zero-CDN, self-hosted `public/fonts/`, bundled `lucide`, semantic tokens in `src/styles/tokens.css`, isolated A4 print styles in `src/styles/print-a4.css`).
- `src/styles/` — `tokens.css` (palette, dark/light tokens, typography scale), `fonts.css`, `primitives.css` (base resets and typography helpers), `print-a4.css` (unified `#a4-sheet` print isolation for desktop and mobile).
- `src/content/ui.he.json` — Hebrew UI copy.
- `src/data/*.json` — Single-source-of-truth operational data (`checklists.json`, `contacts.json`, `equipment.json`, `schedules.json`, `troubleshooting.json`, plus non-overlapping mobile metadata in `mobileCatalog.json`).
- `src/domain/` — Shared TS types (`types.ts`), contact link helpers (`contactLinks.ts`), and runtime JSON validation (`validateData.ts`).
- `src/mobile/` — Unified responsive desktop + mobile workspace (`MobileApp.tsx`, `mobileController.ts`, `mobileDataBuilder.ts`, `mobileData.ts`, `mobileIcons.ts`, `mobileShell.ts`, `mobile.css`, `desktop.css`), backed by `src/data/*.json` with local on-device storage under `electrocore_*` keys.
- `src/pwa/` — Offline PWA installation and service worker (`install.ts`, `worker.js`).

## 3. Workflow, Verification & Deployment
- **Targeted Edits:** Read only relevant files and direct dependencies. Avoid unsolicited refactoring outside the requested task.
- **No Browser by Default:** Do not launch a browser, dev server, or E2E runner unless explicitly asked.
- **Verification:** Docs-only edits require no build. Code/JSON/CSS edits run `bunx tsc -b --noEmit && bun run build` (and `bun run test` / `bun run lint` when touching domain or mobile adapters). Use `bun install --frozen-lockfile` for clean installs; keep `bun.lock` tracked and synced with `package.json` (do not add competing lockfiles). Node.js is pinned via `.node-version` (`22.24.0`) and Bun via `packageManager` (`bun@1.4.5`).
- **Cloudflare Auto-Deploy:** Cloudflare Workers Builds auto-deploys on push to `origin main`. `wrangler.jsonc` uses `not_found_handling: "single-page-application"` so `/`, `/mobile`, and `/mobile/` all route cleanly through the unified SPA. Never run `wrangler deploy` manually or add GitHub Actions deploy workflows.
- **Git:** Commit and push only when requested; keep `git status` scoped to task-related files.

## 4. Response Format
Respond concisely in plain Hebrew with three short parts:
1. **מה בוצע:** 2–4 short bullets (modified files + plain-language summary).
2. **סטטוס בדיקה:** Typecheck / Build / Git status (1–2 lines).
3. **המלצה להמשך:** 1 concrete next step.
