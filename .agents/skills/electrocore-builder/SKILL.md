---
name: electrocore-builder
description: Guides responsive UI changes, equipment, contacts, schedules, A4 inspection forms and interactive tools in the unified MECHANIX workspace.
---

# MECHANIX Builder

Follow [AGENTS.md](../../../AGENTS.md) and consult [RESPONSIVE.md](../../../RESPONSIVE.md) for interface work. Inspect only the relevant path and direct dependencies.

## Workspace

- Trace src/main.tsx through src/app/App.tsx to src/mobile/MobileApp.tsx. Both layouts mount the same shell and controller.
- Update structure in src/mobile/mobileShell.ts and behavior in src/mobile/mobileController.ts. Preserve cleanup, history, focus, storage keys and offline behavior. Register bundled icons in src/mobile/mobileIcons.ts when needed.
- Add Hebrew UI copy in src/content/ui.he.json. Define semantic tokens in src/styles/tokens.css. Use mobile.css for the base and desktop.css for wider screens. Avoid inline sizing and duplicate markup.
- For new interactive tools, isolate deterministic calculations in TypeScript, test them separately and connect the view through the existing workspace lifecycle.

## Data

1. Check src/domain/types.ts and src/domain/validateData.ts before editing src/data/*.json. Keep stable IDs and avoid duplicating records in mobileCatalog.json.
2. Trace src/mobile/mobileData.ts into buildMobileDataset in src/mobile/mobileDataBuilder.ts. Verify the resulting groups, lookup keys and links used by the controller.
3. For equipment, verify domain, group, department, quantity and serial-card references. For contacts, check optional actions and src/domain/contactLinks.ts.
4. For checklists, verify template ID, form code, title, location and items. Check schedule associations, existing drafts and signed records before changing identifiers or item order.
5. For schedules, inspect `ScheduleBoard.tsx` and `scheduleBoard.css` in `src/mobile/`. Verify quarter and month assignments and resulting task links. Keep supplemental metadata consistent with MobileCatalogSupplement.

## Inspection printing and verification

Preserve #a4-sheet in mobileShell.ts, print generation in mobileController.ts and isolation in src/styles/print-a4.css. Keep interactive controls outside printed content. Follow AGENTS.md verification and publication rules. Distinguish source checks from browser and print verification.
