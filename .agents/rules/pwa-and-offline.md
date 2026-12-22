---
trigger: glob
globs: src/pwa/*, scripts/build-worker.mjs, vite.config.ts, wrangler.jsonc, src/mobile/MobileApp.tsx
description: Offline assets, service worker compatibility and updates.
---

# Offline and updates

- Trace src/pwa/install.ts, src/pwa/worker.js and scripts/build-worker.mjs. Build generates dist/sw.js from final assets. Never edit generated output.
- Include new lazy chunks, local fonts and required static resources in offline coverage. Keep private responses out of shared caches. Preserve cache prefixes, version messages and installed-client compatibility across releases.
- Avoid forcing a reload over a draft or signature. Account for older tabs and pending writes before activation or cache cleanup. Follow [storage guidance](security-and-storage.md).
- Inspect build output for changed assets. When browser testing is requested, use a production build to check first online load, offline reopen, deferred screens and update with an existing draft. Report fresh install and upgrade separately. See [release rules](../../AGENTS.md).
