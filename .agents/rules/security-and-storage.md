---
trigger: glob
globs: src/mobile/mobileController.ts, src/mobile/workspaceSync.ts, src/mobile/draftSignature.ts, src/mobile/components/sheets/*.tsx
description: Local records, form ownership and compatible migrations.
---

# Storage and privacy

- Treat drafts, signatures, contacts and records as user data. Use synthetic fixtures. Keep personal data and secrets out of logs, screenshots, commits and external services.
- Preserve browser storage keys, Web Locks and cross-tab messages. Coordinate saves across tabs and release ownership on cleanup. A stale tab must not overwrite newer work. Browser storage is neither a backup nor device sync.
- Before a format change document old and new versions, a recoverable backup and rollback. Validate converted copies before switching readers. Make retries safe and retain originals on failure. Keep signed records intact.
- Test old payloads, interrupted writes, unavailable storage and competing tabs as applicable. Start with tests/workspaceSync.test.ts and tests/draftSignature.test.ts. Browser checks require [authorization](../../AGENTS.md).
