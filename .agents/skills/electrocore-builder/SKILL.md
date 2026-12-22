---
name: electrocore-builder
description: Implement MECHANIX React views, token-based themes, equipment, contacts, schedules, inspections, printing, local persistence and offline updates.
---

# MECHANIX Builder

1. Read [project instructions](../../../AGENTS.md) and locate the owner in the [module map](../../../ARCHITECTURE.md). Inspect only relevant dependencies.
2. For visual work, map each affected element and state to the [token board](../../../DESIGN-SYSTEM.md). If the request conflicts with the theme, explain and ask in Hebrew whether to proceed. Wait for approval before editing. Otherwise continue directly.
3. Choose the relevant path below. Preserve unrelated user changes and existing data. Update the map or board if ownership or roles change.
4. Run the applicable project checks and report actual coverage, limitations and Git status. Never imply that a build verifies appearance or physical printing.

## Implementation paths

- [UI](../../rules/ui-and-styles.md) and [layout](../../../RESPONSIVE.md): start with the owning React view and existing shadcn variants. Trace MobileApp.tsx, bridge types and mobileController.ts for actions. Preserve lazy imports, focus, navigation and cleanup. Test calculations independently.
- [Data](../../rules/data-and-content.md): follow validation, dataset construction and consumers. Check existing draft and record references before changing forms or schedules.
- [Print](../../rules/print-a4.md): trace the React sheet host, controller output and isolated print CSS.
- [Storage](../../rules/security-and-storage.md) and [PWA](../../rules/pwa-and-offline.md): check cross-tab ownership, compatibility and safe updates before changing persistence or assets.
