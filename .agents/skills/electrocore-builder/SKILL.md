---
name: electrocore-builder
description: >-
  Guides adding equipment items or vendor/contact entries, creating A4
  inspection forms or multi-department checklists, and building interactive
  engineering simulators in ElectroCore. Use automatically whenever the user
  asks to add equipment or a vendor/contact, create an A4 inspection form or
  multi-department checklist, or build a new interactive engineering simulator.
---

# ElectroCore Builder

Follow these single-source-of-truth workflows for ElectroCore without duplicating global or glob-scoped rules from `AGENTS.md` and `.agents/rules/`.

## 1. Add an Equipment Item or Vendor / Contact Entry

### Equipment (`src/data/equipment.json`)
1. Verify the schema against `EquipmentItem` in `src/domain/types.ts` and `validateEquipment` in `src/domain/validateData.ts`:
   - Required non-empty strings: `id` (unique), `domain`, `group`, `dept`, `name`.
   - Required number: `qty`.
   - Other fields: `vendor`, `notes`.
2. Add the entry to `src/data/equipment.json`.
3. **No UI/navigation edits needed:** `src/features/equipment/EquipmentPage.tsx` dynamically derives `domains`, `byType` (`group`), and `byDept` (`dept`) from `equipment.json`.

### Vendor / Contact (`src/data/contacts.json`)
1. Verify the schema against `ContactEntry` in `src/domain/types.ts` and `validateContacts` in `src/domain/validateData.ts`:
   - Required non-empty strings: `id` (unique), `role`, `phone`.
   - Optional fields: `whatsapp`, `name` (if present, must be non-empty), `company`, `category`, `mobile`, `email`, `notes`.
2. Add the entry to `src/data/contacts.json`.
3. **No UI/navigation edits needed:** `src/features/contacts/ContactsPage.tsx` dynamically derives `categories` and sanitizes `tel:` / `https://wa.me/` links.

## 2. Create an A4 Inspection Form or Multi-Department Checklist

### Inspection Checklist (`src/data/checklists.json`)
1. Verify the schema against `ChecklistTemplate` in `src/domain/types.ts` and `validateChecklists` in `src/domain/validateData.ts`:
   - Required non-empty strings: `id` (unique), `formCode`, `title`, `location`.
   - Required array: `items` (at least one check item string).
2. Add the template to `src/data/checklists.json`.
3. `src/features/inspection/InspectionPage.tsx` automatically lists all templates from `checklists.json` and renders the printable `<article id="a4-sheet">` (with `.no-print` on interactive controls).
4. If the new checklist introduces new technical units or form code prefixes not matched by `LTR_TOKEN_RE` in `InspectionPage.tsx`, extend `LTR_TOKEN_RE` so those tokens render inside `<span className="ltr-val tabular" dir="ltr">`.

### Multi-Department / Quarterly Schedule Linking (`src/data/schedules.json`)
1. Verify `ScheduleQuarter` in `src/domain/types.ts` and `validateSchedules` in `src/domain/validateData.ts` (`id`: `'Q1' | 'Q2' | 'Q3' | 'Q4'`, `label`, `months` length 3, non-empty `rows` of `{ group, months }`).
2. Add or update rows in `src/data/schedules.json`.
3. Link the schedule `group` to the checklist `id` in `GROUP_TO_TEMPLATE_ID` inside `src/features/maintenance/MaintenancePage.tsx` so `onOpenInspection(templateId)` opens the matching form in `InspectionPage`.
4. Add any new UI labels to `src/content/ui.he.json` under `inspection` or `maintenance`.

## 3. Build an Interactive Engineering Simulator

1. **Hebrew Copy (`src/content/ui.he.json`):** Add a new key under `simulators` (following `autoclave` / `hotWater` / `washer`) for `code`, title, stage/state labels, and control labels.
2. **Component (`src/features/simulators/<Name>Simulator.tsx`):**
   - Model state and deterministic stage/metric tables locally (see `AutoclaveSimulator.tsx` for the `u-card sim-card` and `.sim-card-head` structure).
   - Import copy from `../../content/ui.he.json`.
3. **Register (`src/features/simulators/SimulatorsPage.tsx`):** Import `<NameSimulator />` and render it inside `<section className="simulators-grid">`. Add any simulator-specific styles to `src/features/simulators/SimulatorsPage.css` using semantic tokens.
4. **If adding a new top-level page/route instead of a simulator card:**
   - Add the route union member to `RouteId` in `src/domain/types.ts`.
   - Add the label to `uiText.nav` in `src/content/ui.he.json` and the item to `PRIMARY_NAV_ITEMS` in `src/domain/navigation.ts`.
   - Add the `case` branch in `renderContent()` inside `src/app/App.tsx`.

## 4. Verification

After completing any of the workflows above:
1. Run `npx tsc --noEmit && npm run build` once (plus `npm run lint` when `.ts`/`.tsx` files changed).
2. For A4 inspection form changes, confirm `#a4-sheet` and `.no-print` boundaries remain intact in `InspectionPage.tsx` and `src/styles/print-a4.css`.
