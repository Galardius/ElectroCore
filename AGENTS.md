# ElectroCore — Agent Operating Rules (Model-Agnostic)

## 1. Strict Boundary: Engineering vs. Operational Content
- Treat this repository strictly as a software engineering project.
- `src/data/*.json` (equipment, checklists, schedules, contacts) and `src/content/*.json` (Hebrew UI copy) are user-owned static data.
- NEVER give operational reminders (e.g., monthly maintenance reminders), clinical/technical equipment advice, or unsolicited commentary on hospital schedules during development tasks.
- NEVER edit, invent, or reformat entries in `src/data/*.json` unless the user explicitly asks to update data.

## 2. Language & File Rules
- 100% English for all file names, folder names, TypeScript code, CSS classes, comments, commit messages, and documentation.
- Hebrew (`dir="rtl"`) ONLY for user-facing strings, isolated strictly in `src/content/` and `src/data/`. Do not hardcode Hebrew strings inside `.ts` or `.tsx` files.
- Wrap all numbers, units (`BAR`, `°C`), dates, and equipment IDs (`AUT-11`) in `<span className="ltr-val">`.

## 3. Core Architecture Constraints
- **One Codebase, Adaptive UI:** Share all data, domain logic, state hooks, and design tokens across Desktop and Mobile. Prefer CSS responsiveness (breakpoints driven by content, not a rigid single width), and allow dedicated mobile/desktop presentational sub-components when UX genuinely benefits (e.g., table vs. cards, sticky dock vs. top toolbar). Never duplicate business logic or data.
- **Self-Hosted / Zero-CDN:** Zero external CDN links (no Google Fonts URLs, no external scripts). Load fonts locally from `public/fonts/`. (Full offline PWA / Service Worker caching is a future phase.)
- **Two-Tier Semantic Tokens:** Define all primitive palette values and semantic tokens (`[data-theme="dark"]` default, `[data-theme="light"]` light) only in `src/styles/tokens.css`. Never hardcode hex values inside components.
- **Strict TypeScript:** Write strict TypeScript (`.ts`/`.tsx`) with `import type` for type-only imports and zero unused locals.
- **Print Isolation:** Keep print styles strictly in `src/styles/print-a4.css` (`@media print` outputs only `#a4-sheet` in clean high-contrast print ink).

## 4. File Ownership Map (Start Here, Expand Only to Direct Dependencies)
- `src/styles/tokens.css` — Two-tier tokens (base palette + semantic dark/light surfaces, shadows, spacing, radii, motion).
- `src/styles/primitives.css` — Core reusable neumorphic UI primitives (`.u-card`, `.u-inset`, `.btn-primary`, `.btn-neu`, `.ltr-val`).
- `src/styles/layout.css` — Responsive application shell, sticky header, mobile dock.
- `src/styles/print-a4.css` — A4 print isolation (`@media print`).
- `src/content/ui.he.json` — User-facing Hebrew UI labels and messages.
- `src/data/*.json` — Human-owned domain data (`checklists.json`, `contacts.json`, future `equipment.json`, `troubleshooting.json`).
- `src/domain/` — Shared TypeScript interfaces (`types.ts`) and lightweight runtime JSON validation (`validateData.ts`).
- `src/shared/` — Cross-feature UI components (`AppShell.tsx`, `SignaturePad.tsx`).
- `src/features/<feature>/` — Self-contained feature modules (added progressively).
- Future growth slots (create only when needed): `src/services/` (storage/export/API), `tests/` (unit tests).

## 5. Tiered Verification, Git & Deployment Policy
- **Sync & Plan First:** Pull the latest changes from `origin main` first. Before modifying code or styles, output a concise file-by-file Implementation Plan and wait for user approval.
- **Targeted Reading:** Start with the files directly relevant to the task from the Ownership Map; expand only to direct imports/consumers as needed. Do not scan the whole repository.
- **Surgical Edits Only:** No unsolicited refactoring or out-of-scope style changes.
- **No Browser by Default:** Never launch a browser, dev server, E2E runner, or screenshot tool unless the user explicitly asks ("check in browser"). Visual QA is handled manually by the user to preserve quota.
- **Tiered Checks by Change Type:**
  - Docs / `AGENTS.md`: no build required.
  - JSON data / UI copy: run `npx tsc --noEmit && npm run build` once.
  - CSS / UI / React / TS logic: run `npx tsc --noEmit && npm run build` once (+ fast unit tests for touched logic if present). Stop once passing.
- **Git & Auto-Deploy (Cloudflare Workers Builds):**
  - Cloudflare Workers Builds is already connected to `origin main` (automatically runs `npm run build` and `npx wrangler deploy` on every push to `main`).
  - NEVER run `npm run deploy` or `wrangler deploy` manually, NEVER query Cloudflare deployment APIs, and NEVER create GitHub Actions deployment workflows.
  - Commit and push to `origin main` only when requested. Verify `git status` contains only task-related files.

## 6. Required Response Format (Every Step)
At the end of every task, respond concisely in plain Hebrew with three short parts:
1. מה בוצע: 2–4 short bullets (modified files + plain-language explanation).
2. סטטוס בדיקה: Typecheck / Build / Git status + any risks or limitations if relevant (1–2 lines).
3. המלצה להמשך: 1 concrete, practical next step.