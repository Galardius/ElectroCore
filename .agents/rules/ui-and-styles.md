---
trigger: glob
globs: src/**/*.css, src/**/*.ts, src/**/*.tsx, components.json
description: React, shadcn, Tailwind, RTL and theme decisions.
---

# UI and styling

- Start with the [token board](../../DESIGN-SYSTEM.md). Apply its approval rule before any conflicting change. Follow [responsive guidance](../../RESPONSIVE.md).
- Check components.json for generator settings and aliases. Reuse src/components/ui/ primitives and their variants. Compose feature UI in src/mobile/components/. Use cn from src/lib/utils.ts for conditional classes. Review generated diffs for local customizations.
- Use token-backed Tailwind utilities for component composition. Use CSS for shared variables, complex selectors, layout breakpoints and calendar alignment. Keep src/mobile/scheduleBoard.css focused on the calendar. Check overlapping utility and legacy selectors.
- Bundle Lucide icons and serve fonts from public/fonts/. Avoid CDN dependencies. Preserve accessible names, keyboard navigation and state cues beyond color.
- Use logical direction and isolate mixed-direction IDs, units, dates and numbers with existing ltr-val or appropriate bdi/dir markup. Keep Hebrew labels in src/content/ui.he.json.
- Use type-only imports where applicable. Keep bridge types aligned and remove unused locals. See [checks](../../AGENTS.md).
