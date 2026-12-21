---
trigger: glob
globs: src/styles/print-a4.css, src/mobile/mobileShell.ts, src/mobile/mobileController.ts
description: A4 print isolation rules for MECHANIX print layouts.
---

# A4 Print Isolation

- Keep print styles strictly in `src/styles/print-a4.css` (`@media print` outputs only `#a4-sheet` in clean high-contrast print ink).
- Keep the sheet in `mobileShell.ts` and populate it in `mobileController.ts`. Exclude interactive controls. Follow [verification rules](../../AGENTS.md) and report preview and physical printing separately.
