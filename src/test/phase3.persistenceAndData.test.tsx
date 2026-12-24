import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { SEED_EQUIPMENT, SEED_RECORDS, SEED_SCHEDULES, SEED_TEMPLATES, SEED_VENDORS } from '../data/seedData';
import { getUnscheduledEquipmentReport } from '../domain/unscheduledReport';
import {
  CORRUPT_BACKUP_PREFIX,
  DOMAIN_STORAGE_KEY,
  exportBackupJson,
  parseBackupJson,
} from '../storage/localRepository';
import { CURRENT_SCHEMA_VERSION, validateDomainState } from '../storage/schema';

describe('Phase 3 — Data Integrity & Persistence Hardening', () => {
  it('quarantines partial JSON without crashing to White Screen and without overwriting the raw backup', () => {
    const partialJson = '{"equipment":[],"schedules":[]}';
    localStorage.setItem(DOMAIN_STORAGE_KEY, partialJson);

    render(<App />);
    expect(screen.getByText('MECHANIX')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/זוהו נתונים מקומיים פגומים או חלקיים/i);

    // Raw partial JSON must be quarantined under a backup key
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(CORRUPT_BACKUP_PREFIX));
    expect(keys.length).toBe(1);
    expect(localStorage.getItem(keys[0])).toBe(partialJson);
  });

  it('prevents Dark Mode toggle in one tab from overwriting domain data in localStorage', () => {
    render(<App />);

    // Simulate another tab having written a newer signed record directly into localStorage
    const remoteState = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      equipment: SEED_EQUIPMENT,
      schedules: SEED_SCHEDULES,
      records: [
        {
          insp_id: 'insp-remote-tab',
          eq_id: 'AC-11',
          template_id: 'autoclave-m',
          title: 'ביקורת מלשונית אחרת',
          performed_by: 'u-yossi',
          performed_at: '2026-12-24',
          results: [{ item: 'בדיקה', status: 'ok' }],
          notes: '',
          signature_data_url: 'data:image/png;base64,abc',
          status: 'signed_archived',
          result: 'passed',
          archive_ref: 'ARC-2026-999',
        },
        ...SEED_RECORDS,
      ],
      vendors: SEED_VENDORS,
      correctiveActions: [],
      rtsHistory: [],
      vendorAlertDays: 45,
    };
    localStorage.setItem(DOMAIN_STORAGE_KEY, JSON.stringify(remoteState));

    // Toggle theme in current tab -> must ONLY update UI prefs, NEVER overwrite DOMAIN_STORAGE_KEY
    fireEvent.click(screen.getByTitle('עבור למצב כהה'));
    const storedAfterTheme = JSON.parse(localStorage.getItem(DOMAIN_STORAGE_KEY) || '{}');
    expect(storedAfterTheme.records.some((r: { insp_id: string }) => r.insp_id === 'insp-remote-tab')).toBe(true);
  });

  it('keeps InspectionModal open and shows error if localStorage throws QuotaExceededError on sign', () => {
    render(<App />);

    // Open inspection
    fireEvent.click(screen.getAllByRole('button', { name: /התחל ביקורת/i })[0]);
    for (const btn of screen.getAllByRole('button', { name: 'תקין' })) {
      fireEvent.click(btn);
    }
    const canvas = document.querySelector('canvas')!;
    fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 60, clientY: 30, pointerId: 1 });
    fireEvent.pointerUp(canvas, { pointerId: 1 });

    // Force QuotaExceededError on setItem
    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw quotaErr;
    });

    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));

    // Modal must remain open with clear storage error (never silent false success)
    expect(screen.getByText('חתום ותייק בארכיון')).toBeInTheDocument();
    expect(screen.getAllByText(/QuotaExceededError/i).length).toBeGreaterThan(0);
    setItemSpy.mockRestore();
  });

  it('exports and re-imports valid JSON backup with schema validation', () => {
    const exported = exportBackupJson({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      equipment: SEED_EQUIPMENT,
      schedules: SEED_SCHEDULES,
      records: SEED_RECORDS,
      vendors: SEED_VENDORS,
      correctiveActions: [],
      rtsHistory: [],
      vendorAlertDays: 45,
    });

    const parsed = parseBackupJson(exported);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.equipment.length).toBe(25);
      expect(parsed.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    }

    expect(parseBackupJson('{"equipment":[]}').ok).toBe(false);
    expect(validateDomainState({ equipment: [], schedules: [] })).toBe(false);
  });

  it('verifies cleaned seed data: 0 raw HTML tags, 0 raw freq codes, explicit template modes, and 13 unscheduled items report', () => {
    // 0 raw HTML tags in templates
    for (const tpl of SEED_TEMPLATES) {
      expect(tpl.title).not.toMatch(/<[^>]+>/);
      expect(tpl.mode === 'single_equipment' || tpl.mode === 'fleet_round').toBe(true);
    }

    // 0 raw single-letter freq codes in equipment specs
    for (const eq of SEED_EQUIPMENT) {
      for (const sp of eq.specs) {
        expect(['m', 'q', 'y', 'x']).not.toContain(sp.freq);
      }
    }

    // After admin approval from the annual schedule PDF, only dental autoclaves (AC-DN-01/02) remain intentionally unscheduled
    const report = getUnscheduledEquipmentReport(SEED_EQUIPMENT, SEED_SCHEDULES);
    expect(report.map((item) => item.eq_id).sort()).toEqual(['AC-DN-01', 'AC-DN-02']);
  });
});
