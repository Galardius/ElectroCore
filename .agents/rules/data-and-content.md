---
trigger: glob
globs: src/data/*.json, src/content/*.json, src/domain/*.ts, src/mobile/mobileData*.ts
description: Domain data, validation, mobile adapters and Hebrew copy.
---

# Data and content

- Only edit or reformat domain records on explicit request. Keep shared records in src/data/ and only supplemental metadata in mobileCatalog.json. Put Hebrew interface copy in src/content/ui.he.json. Preserve placeholders and check consumers.
- Trace domain/types.ts and validateData.ts under src/ through mobile/mobileData.ts and buildMobileDataset in mobile/mobileDataBuilder.ts. Verify groups, lookup keys and links.
- Check equipment domain, group, department, quantity and serial references. Check optional contact actions against domain/contactLinks.ts. Verify schedule quarter, month and task links against ScheduleBoard.tsx.
- Preserve template IDs, form codes, item order and schedule associations. Before an incompatible edit map old IDs and answers to new ones, protect signed history, and follow the [migration checks](security-and-storage.md). Test representative old and new fixtures. Follow [verification](../../AGENTS.md).
