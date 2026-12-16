---
trigger: glob
globs: src/styles/print-a4.css, src/features/**/*.tsx, src/shared/**/*.tsx
description: A4 print isolation rules for ElectroCore print layouts.
---

# A4 Print Isolation

- Keep print styles strictly in `src/styles/print-a4.css` (`@media print` outputs only `#a4-sheet` in clean high-contrast print ink).
