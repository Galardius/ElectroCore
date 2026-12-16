---
trigger: glob
globs: src/data/*.json, src/content/*.json
description: Rules for user-owned domain data and Hebrew UI copy JSON files.
---

# Data & Content Boundaries

- `src/data/*.json` (equipment, checklists, schedules, contacts) and `src/content/*.json` (Hebrew UI copy) are user-owned static data.
- NEVER edit, invent, or reformat entries in `src/data/*.json` unless the user explicitly asks to update data.
- **Verification (JSON data / UI copy):** Run `npx tsc --noEmit && npm run build` once.
