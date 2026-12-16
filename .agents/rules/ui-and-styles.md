---
trigger: glob
globs: src/**/*.css, src/**/*.ts, src/**/*.tsx
description: UI, styling, RTL/BiDi wrapping, adaptive layout, zero-CDN, semantic tokens, and strict TypeScript rules for ElectroCore source files.
---

# UI, Styling & TypeScript Rules

- **RTL/BiDi Wrapping:** Wrap all numbers, units (`BAR`, `°C`), dates, and equipment IDs (`AUT-11`) in `<span className="ltr-val">`.
- **Hebrew Isolation:** Do not hardcode Hebrew strings inside `.ts` or `.tsx` files; keep all user-facing Hebrew copy in `src/content/` and `src/data/`.
- **One Codebase, Adaptive UI:** Share all data, domain logic, state hooks, and design tokens across Desktop and Mobile. Prefer CSS responsiveness (breakpoints driven by content, not a rigid single width), and allow dedicated mobile/desktop presentational sub-components when UX genuinely benefits (e.g., table vs. cards, sticky dock vs. top toolbar). Never duplicate business logic or data.
- **Self-Hosted / Zero-CDN:** Zero external CDN links (no Google Fonts URLs, no external scripts). Load fonts locally from `public/fonts/`. (Full offline PWA / Service Worker caching is a future phase.)
- **Two-Tier Semantic Tokens:** Define all primitive palette values and semantic tokens (`[data-theme="dark"]` default, `[data-theme="light"]` light) only in `src/styles/tokens.css`. Never hardcode hex values inside components.
- **Strict TypeScript:** Write strict TypeScript (`.ts`/`.tsx`) with `import type` for type-only imports and zero unused locals.
- **Verification (CSS / UI / React / TS):** Run `npx tsc --noEmit && npm run build` once (+ fast unit tests for touched logic if present). Stop once passing.
