import type { MaintenanceSchedule, ScheduleFrequency, SchedulingPolicy } from '../types/domain';

export function frequencyToMonths(frequency: ScheduleFrequency): number {
  switch (frequency) {
    case 'חודשי':
      return 1;
    case 'רבעוני':
      return 3;
    case 'חצי-שנתי':
      return 6;
    case 'שנתי':
      return 12;
    case '14 חודשים':
      return 14;
  }
}

export function addMonthsIso(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const totalMonths = y * 12 + (m - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonthIndex = ((totalMonths % 12) + 12) % 12; // 0-11
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  const dt = new Date(Date.UTC(targetYear, targetMonthIndex, clampedDay));
  return dt.toISOString().slice(0, 10);
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Calculates the next scheduled due date according to scheduling policy:
 * - 'fixed_calendar' (default): keeps the annual/calendar anchor intact; late execution
 *   advances by calendar intervals from the scheduled anchor until strictly after completionIso.
 * - 'floating': advances by calendar months from the actual completion date.
 */
export function calculateNextDueDate(
  schedule: Pick<MaintenanceSchedule, 'frequency' | 'next_due_date' | 'scheduling_policy'>,
  completionIso: string
): string {
  const policy: SchedulingPolicy = schedule.scheduling_policy ?? 'fixed_calendar';
  const months = frequencyToMonths(schedule.frequency);

  if (policy === 'floating') {
    return addMonthsIso(completionIso, months);
  }

  // Fixed Calendar: advance from scheduled anchor without shifting the plan date
  let nextDue = addMonthsIso(schedule.next_due_date, months);
  let guard = 0;
  while (nextDue <= completionIso && guard < 120) {
    nextDue = addMonthsIso(nextDue, months);
    guard += 1;
  }
  return nextDue;
}
