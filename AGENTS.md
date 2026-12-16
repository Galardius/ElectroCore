# ElectroCore — Global Agent Rules

## 1. Engineering Boundary & Language Defaults
- Treat this repository strictly as a software engineering project. NEVER give operational reminders (e.g., monthly maintenance reminders), clinical/technical equipment advice, or unsolicited commentary on hospital schedules.
- 100% English for all file names, folder names, TypeScript code, CSS classes, comments, commit messages, and documentation.
- Hebrew (`dir="rtl"`) ONLY for user-facing strings, isolated strictly in `src/content/` and `src/data/`.

## 2. Architecture & File Ownership Map
- **Core Architecture:** One adaptive codebase (shared data, domain logic, hooks, and tokens), self-hosted/zero-CDN (`public/fonts/`), two-tier semantic tokens (`src/styles/tokens.css`), strict TypeScript, and isolated A4 print styles (`src/styles/print-a4.css`).
- `src/styles/` — `tokens.css` (palette + dark/light tokens), `primitives.css` (`.u-card`, `.u-inset`, `.btn-primary`, `.btn-neu`, `.ltr-val`), `layout.css` (shell, header, mobile dock), `print-a4.css` (`@media print`).
- `src/content/ui.he.json` — User-facing Hebrew UI copy.
- `src/data/*.json` — User-owned domain data (`checklists.json`, `contacts.json`, future `equipment.json`, `troubleshooting.json`).
- `src/domain/` — Shared TS interfaces (`types.ts`) and runtime JSON validation (`validateData.ts`).
- `src/shared/` — Cross-feature components (`AppShell.tsx`, `SignaturePad.tsx`).
- `src/features/<feature>/` — Self-contained feature modules.
- Future slots (create only when needed): `src/services/`, `tests/`.

## 3. Workflow, Git & Cloudflare Deployment
- **Sync & Plan First:** Pull `origin main` first. Before modifying code or styles, output a concise file-by-file Implementation Plan and wait for user approval.
- **Targeted Reading & Surgical Edits:** Start from the Ownership Map; expand only to direct dependencies. No unsolicited refactoring or out-of-scope changes.
- **No Browser by Default:** Never launch a browser, dev server, E2E runner, or screenshot tool unless explicitly asked ("check in browser").
- **Tiered Checks:** Docs/`AGENTS.md` require no build. Code/JSON/CSS changes run `npx tsc --noEmit && npm run build` once (+ relevant unit tests).
- **Cloudflare Auto-Deploy:** Cloudflare Workers Builds is connected to `origin main` (auto-runs `npm run build` and `npx wrangler deploy` on push). NEVER run `npm run deploy` or `wrangler deploy` manually, query Cloudflare deployment APIs, or create GitHub Actions deployment workflows.
- **Git:** Commit and push to `origin main` only when requested; verify `git status` contains only task-related files.

## 4. Required Response Format (Every Step)
Respond concisely in plain Hebrew with three short parts:
1. מה בוצע: 2–4 short bullets (modified files + plain-language explanation).
2. סטטוס בדיקה: Typecheck / Build / Git status + any risks or limitations if relevant (1–2 lines).
3. המלצה להמשך: 1 concrete, practical next step.
