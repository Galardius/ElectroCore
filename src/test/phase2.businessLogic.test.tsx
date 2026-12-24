import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import {
  deriveInspectionResult,
  getEquipmentStatusAfterInspection,
  resolveEquipmentCandidatesForTemplate,
  validateInspectionSubmission,
} from '../domain/inspectionRules';
import {
  canApproveReturnFromDown,
  canAssignSchedule,
  canCloseCorrectiveAction,
  canManageSystemData,
  canPerformInspection,
  canReturnFromMaintenance,
  canVerifyVendorDoc,
} from '../domain/permissions';
import { addMonthsIso, calculateNextDueDate } from '../domain/scheduleMath';
import {
  DEFAULT_VENDOR_EXPIRY_ALERT_DAYS,
  getVendorDocExpiryState,
  validateNewVendorDoc,
} from '../domain/vendorCompliance';
import { SEED_EQUIPMENT } from '../data/seedData';
import type { InspectionTemplate } from '../types/domain';

function signCanvas() {
  const canvas = document.querySelector('canvas');
  expect(canvas).not.toBeNull();
  fireEvent.pointerDown(canvas!, { clientX: 10, clientY: 10, pointerId: 1 });
  fireEvent.pointerMove(canvas!, { clientX: 90, clientY: 50, pointerId: 1 });
  fireEvent.pointerUp(canvas!, { pointerId: 1 });
}

describe('Phase 2 — Pure Domain Rules', () => {
  it('blocks 100% NA inspections and enforces template-configured mandatory items and NA justification', () => {
    const allNa = [
      { item: 'סעיף 1', status: 'na' as const },
      { item: 'סעיף 2', status: 'na' as const },
    ];
    expect(validateInspectionSubmission(allNa, undefined, true).valid).toBe(false);

    const tpl: InspectionTemplate = {
      template_id: 'custom-tpl',
      tab: 'test',
      title: 'בדיקה',
      frequency: 'חודשי',
      mode: 'single_equipment',
      items: ['סעיף חובה', 'סעיף רגיל'],
      mandatory_item_indices: [0],
      require_na_justification: true,
    };

    // Mandatory item marked NA -> blocked
    const mandatoryNa = [
      { item: 'סעיף חובה', status: 'na' as const, note: 'נימוק' },
      { item: 'סעיף רגיל', status: 'ok' as const },
    ];
    expect(validateInspectionSubmission(mandatoryNa, tpl, true).valid).toBe(false);

    // Optional item NA without justification -> blocked when template requires it
    const missingReason = [
      { item: 'סעיף חובה', status: 'ok' as const },
      { item: 'סעיף רגיל', status: 'na' as const },
    ];
    expect(validateInspectionSubmission(missingReason, tpl, true).valid).toBe(false);

    // Optional item NA with justification -> passes
    const validWithReason = [
      { item: 'סעיף חובה', status: 'ok' as const },
      { item: 'סעיף רגיל', status: 'na' as const, note: 'לא מותקן ביחידה' },
    ];
    expect(validateInspectionSubmission(validWithReason, tpl, true).valid).toBe(true);
  });

  it('never auto-restores DOWN or MAINTENANCE equipment to active after inspection signing', () => {
    expect(getEquipmentStatusAfterInspection('down', 'passed')).toBe('down');
    expect(getEquipmentStatusAfterInspection('maintenance', 'passed')).toBe('maintenance');
    expect(getEquipmentStatusAfterInspection('active', 'passed')).toBe('active');
    expect(getEquipmentStatusAfterInspection('active', 'passed_with_issues')).toBe('maintenance');
    expect(getEquipmentStatusAfterInspection('down', 'passed_with_issues')).toBe('down');
  });

  it('calculates true calendar frequencies with Fixed Calendar default and Floating per-task option', () => {
    // End-of-month clamping & leap year
    expect(addMonthsIso('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonthsIso('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonthsIso('2026-12-19', 14)).toBe('2028-02-19');

    // Fixed Calendar (default): late completion does NOT shift the calendar anchor
    const fixedNext = calculateNextDueDate(
      { frequency: 'חודשי', next_due_date: '2026-12-19' },
      '2026-12-24'
    );
    expect(fixedNext).toBe('2027-01-19');

    // Floating (per-task setting): advances from completion date
    const floatingNext = calculateNextDueDate(
      { frequency: 'חודשי', next_due_date: '2026-12-19', scheduling_policy: 'floating' },
      '2026-12-24'
    );
    expect(floatingNext).toBe('2027-01-24');
  });

  it('resolves template equipment candidates without any equipment[0] fallback', () => {
    expect(resolveEquipmentCandidatesForTemplate('heating-carts', SEED_EQUIPMENT)).toHaveLength(0);
    expect(resolveEquipmentCandidatesForTemplate('autoclave-m', SEED_EQUIPMENT).length).toBeGreaterThan(1);
    expect(deriveInspectionResult([{ item: 'א', status: 'issue' }])).toBe('passed_with_issues');
  });

  it('enforces 4-role RBAC separation (Admin, Manager, Technician, Viewer)', () => {
    expect(canManageSystemData('admin')).toBe(true);
    expect(canManageSystemData('manager')).toBe(false);

    expect(canAssignSchedule('admin')).toBe(true);
    expect(canAssignSchedule('manager')).toBe(true);
    expect(canAssignSchedule('technician')).toBe(false);
    expect(canAssignSchedule('viewer')).toBe(false);

    expect(canApproveReturnFromDown('manager')).toBe(true);
    expect(canApproveReturnFromDown('technician')).toBe(false);
    expect(canReturnFromMaintenance('technician')).toBe(true);
    expect(canReturnFromMaintenance('viewer')).toBe(false);

    expect(canPerformInspection('technician')).toBe(true);
    expect(canPerformInspection('viewer')).toBe(false);

    expect(canCloseCorrectiveAction('manager')).toBe(true);
    expect(canCloseCorrectiveAction('technician')).toBe(false);
    expect(canVerifyVendorDoc('manager')).toBe(true);
    expect(canVerifyVendorDoc('technician')).toBe(false);
  });

  it('evaluates vendor compliance with 45-day alert window and validates new docs', () => {
    expect(DEFAULT_VENDOR_EXPIRY_ALERT_DAYS).toBe(45);
    expect(getVendorDocExpiryState({ expiry_date: '2026-12-23' }, '2026-12-24')).toBe('expired');
    expect(getVendorDocExpiryState({ expiry_date: '2027-02-07' }, '2026-12-24')).toBe('expiring_soon'); // 45 days
    expect(getVendorDocExpiryState({ expiry_date: '2027-02-08' }, '2026-12-24')).toBe('valid'); // 46 days

    expect(validateNewVendorDoc({ year: NaN, title: 'אישור', expiry_date: '2027-12-31' }).valid).toBe(false);
    expect(validateNewVendorDoc({ year: 2027, title: 'אישור', expiry_date: '' }).valid).toBe(false);
    expect(validateNewVendorDoc({ year: 2027, title: 'אישור', expiry_date: '2027-12-31' }).valid).toBe(true);
  });
});

describe('Phase 2 — Integrated UI Workflows', () => {
  it('blocks all-NA inspection in InspectionModal and opens CorrectiveAction on defective inspection', () => {
    const confirmSpy = vi.spyOn(window, 'confirm');
    render(<App />);

    // Start first scheduled inspection from HomeView
    const startButtons = screen.getAllByRole('button', { name: /התחל ביקורת/i });
    fireEvent.click(startButtons[0]);

    // Mark all items NA + sign -> must be blocked
    for (const btn of screen.getAllByRole('button', { name: 'לא רלוונטי' })) {
      fireEvent.click(btn);
    }
    signCanvas();
    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));
    expect(screen.getByText(/לא ניתן להשלים ולחתום על ביקורת שכל סעיפיה/i)).toBeInTheDocument();

    // Mark first item as 'ליקוי' and submit -> archives as 'בוצעה עם ליקויים' + opens CorrectiveAction
    fireEvent.click(screen.getAllByRole('button', { name: 'ליקוי' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));
    expect(screen.queryByText('חתום ותייק בארכיון')).not.toBeInTheDocument();
    expect(confirmSpy).not.toHaveBeenCalled();

    // Verify open Corrective Action alert appears in Notification Bell
    fireEvent.click(screen.getByTitle('פעמון התראות וסגירת מעגל'));
    expect(screen.getByText(/ליקויים פתוחים — טיפול מתקן \(1\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('סגור'));

    // Verify Archive separates 'בוצעה עם ליקויים' from 'חתום ומתויק'
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ביקורות וארכיון' }));
    expect(screen.getByText('בוצעה עם ליקויים')).toBeInTheDocument();
    confirmSpy.mockRestore();
  });

  it('blocks template with 0 matched equipment (heating-carts) instead of falling back to equipment[0]', () => {
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ביקורות וארכיון' }));
    fireEvent.click(screen.getByRole('button', { name: /טפסים לביצוע/i }));

    expect(screen.getByText(/אין ציוד משויך לתבנית זו/i)).toBeInTheDocument();
    expect(screen.queryByText(/ציוד ברירת מחדל:/)).not.toBeInTheDocument();
  });

  it('adds vendor doc as unverified (not auto-verified) and allows manager to verify it', () => {
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ספקים ורגולציה' }));

    fireEvent.click(screen.getAllByRole('button', { name: /הוסף אישור שנתי/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'שמור' }));

    expect(screen.getByText(/\(ממתין לאימות\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /אמת/i }));
    expect(screen.queryByText(/\(ממתין לאימות\)/)).not.toBeInTheDocument();
  });

  it('prevents technician from reassigning or rescheduling in ScheduleView drawer', () => {
    render(<App />);

    // Switch to technician (Adir)
    const userSelect = screen.getByTitle('החלף משתמש פעיל (מנהל מערכת / מנהל תחום / טכנאי)');
    fireEvent.change(userSelect, { target: { value: 'u-adir' } });

    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'לוח טיפולים' }));

    // Open a non-overdue task from calendar grid (sch-06 due 2026-12-29)
    const taskBtn = screen.getByTitle(/ציוד מטבח מרכזי/i);
    fireEvent.click(taskBtn);

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement | null;
    expect(dateInput).not.toBeNull();
    expect(dateInput?.disabled).toBe(true);
    // Technician must not see an editable technician reassignment select in drawer
    expect(screen.queryByRole('combobox', { name: /שיבוץ/i })).not.toBeInTheDocument();
  });

  it('blocks rescheduling a non-overdue task to a past date even for manager', () => {
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'לוח טיפולים' }));

    const taskBtn = screen.getByTitle(/ציוד מטבח מרכזי/i);
    fireEvent.click(taskBtn);

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement | null;
    expect(dateInput).not.toBeNull();
    expect(dateInput?.disabled).toBe(false);

    fireEvent.change(dateInput!, { target: { value: '2026-12-01' } });
    expect(screen.getByText(/לא ניתן להזיז משימה לתאריך שכבר חלף/i)).toBeInTheDocument();
  });
});
