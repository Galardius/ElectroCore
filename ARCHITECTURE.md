# MECHANIX module map

Paths below are relative to src/. Follow the relevant row from entry to consumer.

| Area | Ownership |
| --- | --- |
| Bootstrap | main.tsx imports global CSS, validates JSON and renders app/App.tsx → mobile/MobileApp.tsx. |
| Workspace | mobile/MobileApp.tsx connects React state and callbacks to mobile/mobileController.ts. Keep mount and cleanup paired. Check mobile/types/{homeBridge,viewsBridge,sheetBridge}.ts when changing payloads. |
| Navigation and views | mobile/components/ owns AppHeader, AppNav, HomeView, EquipmentView, InspectionsView and TeamView. Keep both widths on the same state and actions. |
| Deferred UI | mobile/ScheduleBoard.tsx, mobile/components/AppSheetHost.tsx and ScannerDialog.tsx load lazily. Sheet content lives in mobile/components/sheets/. Preserve focus, history and fallback behavior. |
| Data | data/*.json → domain/types.ts and domain/validateData.ts → mobile/mobileData.ts and mobile/mobileDataBuilder.ts → controller and views. UI strings live in content/ui.he.json. |
| Design | [Token board](DESIGN-SYSTEM.md) → styles/tokens.css and index.css → components/ui/ and styles/primitives.css → mobile/ views and layout CSS. This is a design workflow, not CSS import order. |
| Persistence | Inspect mobile/mobileController.ts, mobile/workspaceSync.ts and mobile/draftSignature.ts together for form lifecycle changes. |
| Print | mobile/MobileApp.tsx hosts #a4-sheet. mobile/mobileController.ts fills it. styles/print-a4.css isolates it. |
| Offline | pwa/install.ts and pwa/worker.js work with scripts/build-worker.mjs. The startupColors plugin in vite.config.ts renders index.html and pwa/manifest.webmanifest from the token board for development and build. |

Keep view rendering in React and shared behavior in the existing controller or focused TypeScript modules. Test deterministic calculations separately. Avoid duplicating state in a new screen or coupling a lazy feature to startup.
