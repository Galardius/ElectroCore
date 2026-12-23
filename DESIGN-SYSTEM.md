# MECHANIX token board

Start each design task here. [tokens.css](src/styles/tokens.css) owns the values. The six roles below can evolve with the theme. Start with the shared controls near the top of the file, then check scoped overrides.

## Minimal board

| Role | Current anchors | Apply to |
| --- | --- | --- |
| Surface and text | --background / --foreground, --card / --card-foreground, --muted / --muted-foreground, --popover / --popover-foreground | Pages, cards, secondary text, overlays |
| Action and feedback | --primary / --primary-foreground, --secondary / --secondary-foreground, --destructive, --border, --input, --ring, --freq-* | Actions, fields, focus, status and schedule markers |
| Type | --font-sans, --font-mono, --font-tech, --text-*, --fw-*, --leading-* | Body, headings, labels, values |
| Space and size | --space-*, --gutter, --tap-min, --icon-*, shared size variants | Layout, touch areas, icons |
| Shape and depth | --radius and --radius-*, shared surface and overlay styles | Controls, cards, dialogs |
| Motion | --duration-press, --duration-surface, --ease and reduced-motion behavior | Feedback and transitions |

## Decision before editing

1. Identify affected elements, states, light and dark equivalents, and any shared consumers. Compare with the active theme and equivalent components. For a new design, sketch a compact role-to-token mapping before implementation.
2. Reuse compatible roles directly. New layouts and compositions are welcome. A missing role alone is not a conflict. Add a small semantic role when necessary and update this board in the same change.
3. If a request breaks theme consistency, bypasses a shared role, changes established visual meaning or produces an incompatible state, pause before the affected edits. Explain the specific mismatch and impact in Hebrew, offer a compatible option and ask whether to proceed as requested. Wait for the user's explicit choice. Silence is not approval.
4. Apply approval only to the agreed scope. For a local exception use a named, scoped variant backed by tokens. For an approved theme change update the shared source, paired foregrounds, both modes and this board. Do not silently restyle unrelated screens.

## From role to element

- [index.css](src/index.css) imports the board once. The board maps Tailwind scales, shadcn roles, light and dark themes, workspace overrides and the component layer. Keep @theme inline radii separate from the fixed workspace radii. Calendar aliases activate with the lazy stylesheet. Frequency selectors choose an existing role locally.
- Use role aliases before fixed measures. The lower scales preserve exact units for type, spacing, rules, print and artwork. Change a role for a local adjustment. Changing a shared measure affects unrelated roles with the same original dimension. Keep rem and px distinct.
- The signature canvases read ink and width from computed styles. Vite reads --canvas-light and --canvas-dark as six-digit hex for the initial HTML and PWA manifest. Keep these startup values concrete. The public manifest URL remains /manifest.webmanifest.
- Keep media and container conditions, font-face descriptors, page setup, SVG geometry and live progress measurements in their owning context. They are not interchangeable with UI style values.
- Route every new or changed visual property through the board, including icons, charts, menus, forms, dialogs and empty states. Reuse shared variants or token-backed utilities. Keep layout geometry and data-driven measurements separate from theme values.
- Example: a primary action uses [Button](src/components/ui/button.tsx), its default variant, bg-primary and text-primary-foreground. Choose size through the shared variant. Check hover, pressed, focus, disabled and invalid states where applicable. Avoid per-screen color or font overrides.
- Print uses separate output rules. Keep semantic meaning and legibility when translating screen roles to print.

## Workspace geometry

Use `--page-header-min` for view headings, `--field-height` for search and form controls, `--row-min` for single lines and `--detail-row-min` for contact rows. Rows can grow with Hebrew labels. Use `--badge-min` for frequency labels and `--tile-icon-box` for category and shortcut icons. Keep `--tap-min` independent of the icon size. ListSearch owns equipment, inspection and contact search. The global search shares its surface and keeps the scanner and voice actions.

The inspection header offsets the scroll container's `--workspace-inset` and uses an opaque canvas. Keep the mobile dock through 768 CSS pixels. Use inline navigation from 769 pixels.

## Cyber White LED & Matte Graphite theme

All workspace views share the Cyber White LED Light theme (`--canvas-light: #eef3f8`, `--eh-surface: #f5f7fa`, `--eh-surface-in: #e8eef5`, `--eh-hairline: #c8d0da`, `--eh-text: #152030`, `--eh-text-muted: #64748b`, `--action-light: #007fff`) with Soft Ceramic Neumorphism elevation and recessed inset shadows, and the neutral Matte Graphite Dark theme (`--canvas-dark: #1e1e21`, `--eh-surface: #252529`, `--eh-surface-in: #151518`, `--eh-hairline: rgba(255, 255, 255, 0.07)`, `--eh-text: #f0f2f5`, `--eh-text-muted: #9298a3`, `--action-dark: #1cc8ff`) with zero navy/blue tinting. Shared utility classes `.cyber-card`, `.cyber-recessed`, `.cyber-btn`, `.led-gradient-bg`, `.led-underline`, and `.led-active-rim` live in [tokens.css](src/styles/tokens.css). Shared SVG `<RadialGauge />` ([RadialGauge.tsx](src/mobile/components/RadialGauge.tsx)) powers both Home and Equipment telemetry rings.

Typography enforces self-hosted `Rubik` globally for Hebrew copy and `JetBrains Mono` (`tabular-nums`, `dir="ltr"`) via `.num-mono` / `.ltr-val` for numbers, years, dates, phone numbers, serials, and counters. Desktop containers span full widescreen width up to `1840px` (`px-4 sm:px-6 xl:px-10`). The QR/barcode scan button (`#btn-home-scan`) is hidden on desktop (`md:hidden`) and styled as a tactile ceramic/graphite icon button on mobile.

Frequency badges stay neutral monochrome; pure colored status dots (`--freq-m: #00c83c`, `--freq-q: #ff6d00`, `--freq-y: #007fff`, `--freq-x: #8f00ff`) appear only inside detailed task/inspection rows and calendar items. The home dashboard in [home.css](src/mobile/home.css) uses the scoped `--dash-*` roles in the token board. Keep monthly signatures device-local and separate from scheduled work. Week four extends through the last day of the displayed month.
