---
trigger: glob
globs: src/data/*.json, src/content/*.json
description: Rules for user-owned domain data and Hebrew UI copy JSON files.
---

# MECHANIX data and content

- Only change or reformat domain records on explicit request. Keep stable IDs and checklist item order compatible with stored drafts and records.
- Keep shared records in `src/data/`. Use `mobileCatalog.json` only for supplemental metadata. Store Hebrew UI copy in `src/content/ui.he.json`.
- Check types and validation in `src/domain/`, then trace the shared dataset through `src/mobile/mobileDataBuilder.ts`. Follow [verification rules](../../AGENTS.md).
