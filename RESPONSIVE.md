# Adaptive RTL workspace

Follow the [token board](DESIGN-SYSTEM.md) before visual changes. Use the same data, actions, state, keyboard access and history at every width. Adapt composition to available space. Keep print separate.

## Current behavior

- mobile/MobileApp.tsx under src/ uses 769px for wide mode. Bottom navigation and sheets give way to top navigation and centered dialogs. Check src/mobile/desktop.css and scheduleBoard.css around 980px and any local thresholds. Keep installation visibility independent of navigation.
- Start with compact layouts in shared components or src/mobile/mobile.css. Extend in desktop.css. Prefer intrinsic grids or container queries where content drives layout. Preserve ordered calendar columns.
- Use logical spacing, safe-area insets and readable Hebrew wrapping. Keep identifiers legible in mixed-direction text. Preserve visible keyboard focus, reduced motion and dialog focus return.
- Aim for at least --tap-min (currently 44px) on both axes of touch targets. Check the actual hit area after flex shrink. A small icon or compact button variant alone does not guarantee this. Keep input text at least 16px to avoid unwanted zoom.

## Requested visual verification

For local changes check the affected view, both themes and nearby breakpoints. For broad layout changes cover 320, 360, 390, 768, 769, 979, 980, 1024, 1440 and 1920 CSS pixels and 200% zoom. Check long labels, navigation, search, clear and scan actions, calendar, contacts, drafts, signatures and dialogs for clipped or lost controls. Report actual coverage and gaps. Follow [AGENTS.md](AGENTS.md) for authorization.
