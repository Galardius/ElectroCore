---
trigger: glob
globs: src/**/*.css, src/**/*.ts, src/**/*.tsx
description: UI, styling, RTL/BiDi, typography floor, and TypeScript rules for ElectroCore source files.
---

# UI, Styling & TypeScript Rules

- **RTL/BiDi:** Wrap numbers, units (`BAR`, `°C`), dates, and equipment IDs (`AUT-11`) in `<span className="ltr-val">`.
- **Hebrew Copy:** Keep user-facing Hebrew strings in `src/content/ui.he.json` and `src/data/*.json`.
- **Tokens & Surfaces:** Define theme colors, shadows, and typography tokens in `src/styles/tokens.css` (theme-picker metadata in `AppShell.tsx` is allowed to mirror swatch hexes). Prefer rounded rectangles/squares everywhere (`--radius-pill: 8px`, no capsule pills); keep small badges flat and reserve circular (`50%`) concave styling for small icon buttons (`.icon-toggle`, `.accent-swatch-btn`) and recessed LED indicators (`.ec-led-bezel`).
- **Typography Floor:** Use `--text-body` (`15.5px` desktop / `16px` mobile), `--text-sm` (`14px`), and `--text-xs` (`13px` minimum for readable Hebrew).
- **Adaptive UI:** Share data, domain logic, and tokens across Desktop and Mobile; keep touch targets `>= 44px` (`--tap-min`) without distorting icon buttons (`.icon-toggle` keeps `padding: 0`).
- **Strict TypeScript:** Use `import type` for type-only imports and keep zero unused locals.
