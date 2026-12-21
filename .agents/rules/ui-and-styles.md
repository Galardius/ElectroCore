---
trigger: glob
globs: src/**/*.css, src/**/*.ts, src/**/*.tsx
description: UI, styling, RTL/BiDi, typography floor, and TypeScript rules for MECHANIX source files.
---

# UI, Styling & TypeScript Rules

- **RTL/BiDi:** Wrap numbers, units (`BAR`, `°C`), dates, and equipment IDs (`AUT-11`) in `<span className="ltr-val">`.
- Follow [RESPONSIVE.md](../../RESPONSIVE.md) for tokens, typography, target size, breakpoints and visual checks. Preserve rounded rectangular controls and flat badges.
- Use `mobile.css` for compact layouts, `desktop.css` for wider layouts and `scheduleBoard.css` for calendar styling.
- Use type-only imports where applicable and remove unused locals. Follow [AGENTS.md](../../AGENTS.md) for copy ownership and verification.
