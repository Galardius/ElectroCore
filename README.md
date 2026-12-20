# ElectroCore

Adaptive Hebrew RTL maintenance, equipment, A4 inspection forms, troubleshooting guides, and vendor contacts portal built with React, TypeScript, and Vite.

## Commands

```bash
npm run dev      # Start local dev server
npm run build    # Type-check and build production bundle
npm run lint     # Run Oxlint
```

## Project Structure

- `src/styles/` — Design tokens (`tokens.css`), shared UI primitives (`primitives.css`), shell layout (`layout.css`), and unified A4 print styles (`print-a4.css`).
- `src/content/` — Hebrew UI copy (`ui.he.json`).
- `src/data/` — Single-source-of-truth JSON domain data (`equipment.json`, `checklists.json`, `schedules.json`, `troubleshooting.json`, `contacts.json`, `mobileCatalog.json`).
- `src/domain/` — TypeScript interfaces, domain mappings, and runtime JSON validators.
- `src/shared/` — Desktop/tablet application shell and signature pad.
- `src/features/` — Desktop/tablet feature pages (`home`, `maintenance`, `inspection`, `equipment`, `guides`, `contacts`).
- `src/mobile/` — Zero-CDN lazy-loaded mobile workspace automatically rendered on narrow viewports (`<= 768px`) and on `/mobile` / `/mobile/`, reading directly from `src/data/*.json` with local on-device storage under `electrocore_*` keys.

## Deployment

Pushes to `origin main` automatically build and deploy via Cloudflare Workers Builds. All routes (`/`, `/mobile`, `/mobile/`) are served by the unified SPA bundle (`wrangler.jsonc` `assets.not_found_handling: "single-page-application"`).
