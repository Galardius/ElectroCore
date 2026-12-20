---
trigger: glob
globs: src/data/*.json, src/content/*.json
description: Rules for user-owned domain data and Hebrew UI copy JSON files.
---

# Data & Content Boundaries

- `src/data/*.json` (`equipment.json`, `checklists.json`, `schedules.json`, `troubleshooting.json`, `contacts.json`, `mobileCatalog.json`) and `src/content/*.json` (Hebrew UI copy) are the single source of truth for both desktop and mobile views.
- The mobile workspace (`src/mobile/`) derives its operational lists directly from `src/data/*.json` via `src/mobile/mobileDataBuilder.ts` and persists drafts/preferences locally on-device under `electrocore_*` keys.
- NEVER edit, invent, or reformat entries in `src/data/*.json` unless the user explicitly asks to update data.
- **Verification (JSON data / UI copy):** Run `npx tsc --noEmit && npm run build && npm test` once.
