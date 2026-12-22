# MECHANIX

Hebrew RTL maintenance workspace for equipment, schedules, inspections, troubleshooting and contacts. One React and TypeScript application serves desktop and mobile. Records, drafts and preferences are browser-local. Tab coordination does not synchronize devices.

## Setup

Use Node.js 22.24.0 (.node-version) and Bun 1.4.5 (package.json). From the repository root run `bun install --frozen-lockfile`. On Windows use PowerShell with both tools on PATH. The [managed Bash environment](.agents/environment.json) requires npm and runs pinned tools through npm exec without editing shell profiles.

For a requested preview run `bun run dev` (Vite, port 3000, all interfaces). See [AGENTS.md](AGENTS.md) for checks and release rules.

## Project guide

- [Architecture and module map](ARCHITECTURE.md) — trace a feature before editing.
- [Token board](DESIGN-SYSTEM.md) — choose shared roles and review theme compatibility.
- [Responsive interface](RESPONSIVE.md) — adapt and verify the same workspace across widths.

## Release and compatibility

Pushing to origin/main triggers Cloudflare Workers Builds. The SPA fallback in wrangler.jsonc supports /, /mobile and /mobile/. Use MECHANIX in product copy. Preserve the electrocore Worker name, electrocore-builder skill name and legacy browser identifiers. See [storage](.agents/rules/security-and-storage.md) and [offline updates](.agents/rules/pwa-and-offline.md) before migration.
