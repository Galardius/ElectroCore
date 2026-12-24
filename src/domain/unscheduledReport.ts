import type { Equipment, MaintenanceSchedule } from '../types/domain';

export interface UnscheduledEquipmentItem {
  eq_id: string;
  name: string;
  category: string;
  location: string;
  status: Equipment['status'];
  template_id?: string;
  specs_count: number;
  admin_note: string;
}

/**
 * Decision 6: Do NOT auto-enable schedules for unscheduled equipment.
 * Produces a structured completion list for System Admin approval.
 */
export function getUnscheduledEquipmentReport(
  equipment: Equipment[],
  schedules: MaintenanceSchedule[]
): UnscheduledEquipmentItem[] {
  const scheduledIds = new Set(schedules.map((s) => s.eq_id));

  return equipment
    .filter((eq) => !scheduledIds.has(eq.eq_id))
    .map((eq) => {
      let adminNote = 'נדרש אישור מנהל מערכת להפעלת תזמון וקביעת תדירות/מדיניות';
      if (eq.eq_id === 'ELV-MAIN' && eq.template_id === 'hoists') {
        adminNote = 'לתשומת לב מנהל: מקושר כרגע לתבנית hoists (מנופי אדם) — יש לאשר תבנית ייעודית למעליות ותזמון חיצוני';
      }
      return {
        eq_id: eq.eq_id,
        name: eq.name,
        category: eq.category,
        location: eq.location,
        status: eq.status,
        template_id: eq.template_id,
        specs_count: eq.specs.length,
        admin_note: adminNote,
      };
    });
}
