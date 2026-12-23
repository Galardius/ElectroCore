# MECHANIX — Product Vision, Data Architecture & Roadmap

## 1. Vision & Dual Experience
MECHANIX is a Hebrew RTL maintenance & operations web platform for the Hospital Electro-Mechanics Technical Services unit.
- **Mobile (Field):** Fast, uncluttered, thumb-friendly. Today / Week / Month schedule, internal + external maintenance calendar, QR quick-view, closed-loop notifications.
- **Desktop (Cockpit):** Expanded management dashboard, reports, signed inspection archive, annual vendor compliance docs, team task assignment (Manager: Shimon -> Technicians: Yossi, Adir), and interactive animated technical system models/training.

## 2. Single Source of Truth (Relational Schema)
Every piece of equipment (`eq_id`, e.g., `AC-11`) is defined once and cross-linked across all views:
- `Equipment` (`eq_id`, `name`, `category`, `location`, `status`, `qrCode`, `deptId`, `vendorIds[]`)
- `MaintenanceSchedule` (`sched_id`, `eq_id`, `type: 'internal' | 'external'`, `frequency`, `nextDueDate`, `assignedTo`, `vendorId?`, `inspectionTemplateId`)
- `InspectionRecord` (`insp_id`, `sched_id`, `eq_id`, `performedBy`, `completedAt`, `signatureData`, `archivePdfUrl`, `status: 'draft' | 'signed_archived'`)
- `FaultGuide` (`fault_id`, `eq_id`, `symptom`, `troubleshootingSteps[]`, `relatedVendorId?`)
- `Vendor` (`vendor_id`, `name`, `role`, `phone`, `complianceDocs: { year, title, fileUrl, expiresAt }[]`)
- `DepartmentContact` (`dept_id`, `departmentName`, `contactName`, `role`, `phone`)
- `User` (`user_id`, `name`, `role: 'manager' | 'technician'`)

## 3. Core Behavioral Rules
1. **Closed-Loop Notification Bell:** Dynamically computes upcoming & overdue schedules. Clicking opens the linked inspection form. Overdue alerts **cannot** be manually dismissed; they clear ONLY when `InspectionRecord.status === 'signed_archived'`, advancing `nextDueDate` automatically.
2. **QR Field View (`/equipment/:eq_id`):** Instant access to specs, linked troubleshooting guide, one-tap call to assigned vendors/engineers, and one-tap call to the relevant hospital department head / head nurse for downtime updates.
3. **Desktop Management & Audit:** Manager task assignment per technician, historical search (by equipment, year, and technician), annual vendor certificates vault, and interactive system models linked to equipment.

## 4. Phased Implementation Plan
- **Phase 1 (Foundation):** Unified TypeScript schema, relational data layer, full cross-linking across existing pages.
- **Phase 2 (Field Core):** Mobile Home (Today/Week/Month), unified internal/external calendar, QR equipment quick-view, Closed-Loop Notification Bell.
- **Phase 3 (Desktop Cockpit):** Manager task assignment, searchable historical archive, annual vendor compliance docs vault.
- **Phase 4 (Interactive Knowledge Hub):** Lazy-loaded animated/interactive system models & training guides linked to equipment.
