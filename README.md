# ElectroCore

Adaptive Hebrew RTL maintenance, equipment, A4 inspection forms, troubleshooting guides, and vendor contacts portal built with React, TypeScript, and Vite.

## Commands

```bash
npm run dev      # Start local dev server
npm run build    # Type-check and build production bundle
npm run lint     # Run Oxlint
```

## Project Structure

- `src/styles/` — Design tokens (`tokens.css`), shared UI primitives (`primitives.css`), shell layout (`layout.css`), and A4 print styles (`print-a4.css`).
- `src/content/` — Hebrew UI copy (`ui.he.json`).
- `src/data/` — Static JSON domain data (`equipment.json`, `checklists.json`, `schedules.json`, `guides.json`, `contacts.json`).
- `src/domain/` — TypeScript interfaces and runtime JSON validators.
- `src/shared/` — Application shell, navigation, and signature pad.
- `src/features/` — Feature pages (`home`, `maintenance`, `inspection`, `equipment`, `guides`, `contacts`).

## Deployment

Pushes to `origin main` automatically build and deploy via Cloudflare Workers Builds.
