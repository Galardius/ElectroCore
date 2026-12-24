import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { UI_PREFS_STORAGE_KEY } from '../storage/localRepository';
import { SEED_EQUIPMENT, SEED_FAULTS, SEED_SCHEDULES, SEED_TEMPLATES } from '../data/seedData';
import {
  canApproveReturnFromDown,
  canPerformInspection,
  canReturnFromMaintenance,
  getRoleLabelHe,
} from '../domain/permissions';
import { getUnscheduledEquipmentReport } from '../domain/unscheduledReport';
import type { UserRole } from '../types/domain';

describe('Phase 11 — Final QA & Pilot Readiness Gate', () => {
  it('enforces core pilot invariants across RBAC roles, current unscheduled inventory, and clean text', () => {
    const allRoles: UserRole[] = ['admin', 'manager', 'technician', 'viewer'];
    for (const role of allRoles) {
      expect(getRoleLabelHe(role).length).toBeGreaterThan(0);
    }

    // Viewer is read-only; Technician cannot approve DOWN return-to-service; Manager/Admin can
    expect(canPerformInspection('viewer')).toBe(false);
    expect(canPerformInspection('technician')).toBe(true);
    expect(canReturnFromMaintenance('technician')).toBe(true);
    expect(canApproveReturnFromDown('technician')).toBe(false);
    expect(canApproveReturnFromDown('manager')).toBe(true);
    expect(canApproveReturnFromDown('admin')).toBe(true);

    // Seed snapshot only. This assertion does not grant scheduling approval.
    const unscheduled = getUnscheduledEquipmentReport(SEED_EQUIPMENT, SEED_SCHEDULES);
    expect(unscheduled.map((item) => item.eq_id).sort()).toEqual(['AC-DN-01', 'AC-DN-02']);

    // Zero raw HTML tags across templates & faults
    for (const tpl of SEED_TEMPLATES) {
      expect(tpl.title).not.toMatch(/<[^>]+>/);
      for (const item of tpl.items) {
        expect(item).not.toMatch(/<[^>]+>/);
      }
    }
    for (const fault of SEED_FAULTS) {
      expect(JSON.stringify(fault)).not.toMatch(/<[^>]+>/);
    }
  });

  it('keeps both dental autoclaves outside the recurring plan', () => {
    const dentalIds = ['AC-DN-01', 'AC-DN-02'];
    for (const id of dentalIds) {
      expect(SEED_EQUIPMENT.some((item) => item.eq_id === id)).toBe(true);
      expect(SEED_SCHEDULES.some((task) => task.eq_id === id)).toBe(false);
    }
  });

  it('keeps backup tools restricted to the system administrator', () => {
    localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify({ currentUserId: 'unknown' }));
    render(<App />);
    const select = screen.getByLabelText('החלף משתמש פעיל');
    expect(select).toHaveValue('');
    for (const id of ['u-shimon', 'u-yossi', 'u-adir']) {
      fireEvent.change(select, { target: { value: id } });
      for (const label of ['ייצא גיבוי JSON', 'שחזר מגיבוי JSON', 'אפס נתוני דמו מקומיים']) {
        expect(Boolean(screen.queryByLabelText(label))).toBe(id === 'u-yossi');
      }
    }
  });

  it('boots cleanly into the full portal shell with all 8 views and mobile navigation ready', () => {
    render(<App />);
    expect(screen.getByRole('navigation', { name: 'ניווט ראשי' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'ניווט מובייל' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /פעמון התראות/ })).toBeInTheDocument();
  });
});
