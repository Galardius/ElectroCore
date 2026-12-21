# MECHANIX responsive interface

Use one RTL workspace for all screen sizes. Keep data, actions, state, keyboard access and navigation history consistent across widths.

## Ownership

- Define shared values in `src/styles/tokens.css`. Keep light and graphite theme values scoped to `.ec-mobile-root` and its dark attribute. Use semantic variables in components.
- Start with compact styles in `src/mobile/mobile.css`. Extend the same controls in `src/mobile/desktop.css`. Keep screen rules independent from `src/styles/print-a4.css`.
- Keep Hebrew labels in `src/content/ui.he.json`. Avoid inline style overrides for type, spacing and target size.

## Component rules

- Use Rubik, logical spacing, RTL order and existing safe-area insets. Preserve LTR identifiers. Respect reduced motion.
- Use the shared spacing scale, typically 8–16px between controls. Use `--gutter` for workspace edges.
- Aim for 15–16px body text, 13–14px metadata and fluid headings. Keep form inputs at least 16px. Allow long Hebrew labels to wrap. Check dense calendar and navigation labels separately.
- Give interactive targets at least `--tap-min` (44px) on both axes. Icons can remain smaller. Check flex shrink, crowded rows, focus visibility and adjacent targets.
- Choose layout changes based on available content space. Prefer intrinsic grids for independent cards and container queries for local changes. Keep ordered calendar columns aligned.

## Current layout

Bottom navigation and bottom sheets are the default. Top navigation and centered dialogs start at 769px. The compact desktop range ends before 980px. Check component-specific thresholds in `desktop.css` and `scheduleBoard.css` before changing layout. Keep installation visibility independent of navigation.

## Verification

Follow [AGENTS.md](AGENTS.md) for local checks and browser authorization. When visual testing is requested, cover 320, 360, 390, 768, 769, 979, 980, 1024, 1440 and 1920 CSS pixels. Check both themes and 200% zoom. Inspect navigation, search with clear and scan actions, calendar cells, contact actions, drafts, signatures and dialogs for clipping, overlap and lost controls. Verify A4 preview separately. Report untested cases.
