# ElectroCore — Global Agent Rules

## 1. Engineering Scope & Language
- Treat this repository strictly as a software engineering project. Never add unsolicited operational reminders, hospital schedule commentary, or clinical advice.
- Use English for all file/folder names, TypeScript code, CSS classes, comments, commit messages, and documentation.
- Keep Hebrew (`dir="rtl"`) user-facing copy in `src/content/` and domain data in `src/data/`.

## 2. Architecture & File Ownership
- **Core:** Single adaptive React + TypeScript + Vite codebase (zero-CDN, self-hosted `public/fonts/`, semantic tokens in `src/styles/tokens.css`, isolated A4 print styles in `src/styles/print-a4.css`).
- `src/styles/` — `tokens.css` (palette, dark/light tokens, typography scale), `primitives.css` (`.u-card`, `.u-concave`, `.u-convex`, `.u-inset`, `.btn-primary`, `.btn-neu`, `.ltr-val`), `layout.css` (header, mobile dock), `print-a4.css`.
- `src/content/ui.he.json` — Hebrew UI copy.
- `src/data/*.json` — User-owned domain data (`checklists.json`, `contacts.json`, `equipment.json`, `guides.json`, `schedules.json`).
- `src/domain/` — Shared TS types (`types.ts`), navigation, and runtime JSON validation (`validateData.ts`).
- `src/shared/` — Cross-feature components (`AppShell.tsx`, `MobileBottomNav.tsx`, `SignaturePad.tsx`).
- `src/features/<feature>/` — Self-contained feature modules (`home`, `maintenance`, `inspection`, `equipment`, `guides`, `contacts`).

## 3. Workflow, Verification & Deployment
- **Targeted Edits:** Read only relevant files and direct dependencies. Avoid unsolicited refactoring outside the requested task.
- **No Browser by Default:** Do not launch a browser, dev server, or E2E runner unless explicitly asked.
- **Verification:** Docs-only edits require no build. Code/JSON/CSS edits run `npx tsc --noEmit && npm run build` once.
- **Cloudflare Auto-Deploy:** Cloudflare Workers Builds auto-deploys on push to `origin main`. Never run `wrangler deploy` manually or add GitHub Actions deploy workflows.
- **Git:** Commit and push only when requested; keep `git status` scoped to task-related files.

## 4. Response Format
Respond concisely in plain Hebrew with three short parts:
1. **מה בוצע:** 2–4 short bullets (modified files + plain-language summary).
2. **סטטוס בדיקה:** Typecheck / Build / Git status (1–2 lines).
3. **המלצה להמשך:** 1 concrete next step.
