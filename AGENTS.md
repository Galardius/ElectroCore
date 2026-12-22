# MECHANIX agent guidelines

## Scope

- Keep work focused on software engineering. Omit unsolicited operational reminders, hospital schedule commentary and clinical advice.
- Use English for paths, code, CSS classes, comments, commits and documentation. Keep Hebrew RTL interface copy in `src/content/ui.he.json`. Edit domain records in `src/data/` only on explicit request.
- Read only relevant files and direct dependencies. Use the [module map](README.md) and preserve the compatibility identifiers described there.

## Implementation

- Maintain one adaptive React, TypeScript and Vite workspace. Bundle Lucide and serve fonts from `public/fonts/`. Avoid CDN dependencies.
- Follow [responsive guidance](RESPONSIVE.md) and the focused rules for [UI](.agents/rules/ui-and-styles.md), [data](.agents/rules/data-and-content.md) and [A4 printing](.agents/rules/print-a4.md).
- Preserve local drafts, signatures, records, cross-tab coordination and offline updates. Keep generated assets out of source edits.

## Verification and release

- Use the versions and clean install in [README.md](README.md). Keep `bun.lock` tracked and synchronized with `package.json` as the sole lockfile.
- Documentation-only changes need no build. For code, JSON or CSS run `bunx tsc -b --noEmit && bun run build`. For domain, data, copy or mobile adapter changes also run `bun run test` and `bun run lint`.
- Keep `bun run dev` running on port 3000 after code, JSON or CSS changes so the preview stays updated (configured in `.agents/environment.json`). Launch a browser or E2E runner only when explicitly requested. Distinguish automated checks from visual and physical print verification.
- Scope Git status to the task. Commit and push only when requested. Pushing to `origin/main` triggers deployment. Never run `wrangler deploy` manually or add GitHub Actions deployment workflows.

## Response

Respond concisely in plain Hebrew. Use these three sections in order.

1. **מה בוצע** — 2–4 short bullets covering changed files and outcomes.
2. **סטטוס בדיקה** — 1–2 lines on typecheck, build and Git status.
3. **המלצה להמשך** — one concrete next step.
