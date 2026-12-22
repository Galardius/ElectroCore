---
trigger: glob
globs: src/styles/print-a4.css, src/mobile/MobileApp.tsx, src/mobile/mobileController.ts
description: A4 output ownership and verification.
---

# A4 printing

- Keep #a4-sheet in src/mobile/MobileApp.tsx and populate it in src/mobile/mobileController.ts. Escape dynamic text before HTML insertion. Preserve RTL, identifiers, item order and signatures.
- Isolate print styles in src/styles/print-a4.css. Print only the sheet, without controls or overlays. Keep high contrast independent of screen theme.
- When authorized, check A4 preview for long values, clipping, page breaks and signature placement. Report preview and physical printing separately. Follow [verification](../../AGENTS.md).
