import { describe, expect, it } from 'vitest';
import {
  SEED_DEPARTMENTS,
  SEED_EQUIPMENT,
  SEED_FAULTS,
  SEED_RECORDS,
  SEED_SCHEDULES,
  SEED_SYSTEM_MODELS,
  SEED_TEMPLATES,
  SEED_USERS,
  SEED_VENDORS,
  TODAY_ISO,
} from '../data/seedData';

function findDuplicates<T>(items: T[], selector: (item: T) => string | undefined): string[] {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const item of items) {
    const val = selector(item);
    if (!val) continue;
    if (seen.has(val)) duplicates.push(val);
    seen.add(val);
  }
  return duplicates;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

describe('Seed Data Integrity (Baseline)', () => {
  it('contains the expected baseline entity counts', () => {
    expect(SEED_USERS).toHaveLength(4);
    expect(SEED_VENDORS).toHaveLength(25);
    expect(SEED_DEPARTMENTS).toHaveLength(18);
    expect(SEED_EQUIPMENT).toHaveLength(25);
    expect(SEED_TEMPLATES).toHaveLength(15);
    expect(SEED_SCHEDULES).toHaveLength(28);
    expect(SEED_RECORDS).toHaveLength(4);
    expect(SEED_FAULTS).toHaveLength(27);
    expect(SEED_SYSTEM_MODELS).toHaveLength(3);
    expect(TODAY_ISO).toMatch(ISO_DATE_RE);
  });

  it('has zero duplicate primary IDs, serials, QR codes, or archive references', () => {
    expect(findDuplicates(SEED_USERS, (u) => u.user_id)).toEqual([]);
    expect(findDuplicates(SEED_VENDORS, (v) => v.vendor_id)).toEqual([]);
    expect(findDuplicates(SEED_DEPARTMENTS, (d) => d.dept_id)).toEqual([]);
    expect(findDuplicates(SEED_EQUIPMENT, (e) => e.eq_id)).toEqual([]);
    expect(findDuplicates(SEED_EQUIPMENT, (e) => e.serial)).toEqual([]);
    expect(findDuplicates(SEED_EQUIPMENT, (e) => e.qr_code)).toEqual([]);
    expect(findDuplicates(SEED_TEMPLATES, (t) => t.template_id)).toEqual([]);
    expect(findDuplicates(SEED_SCHEDULES, (s) => s.sched_id)).toEqual([]);
    expect(findDuplicates(SEED_RECORDS, (r) => r.insp_id)).toEqual([]);
    expect(findDuplicates(SEED_RECORDS, (r) => r.archive_ref)).toEqual([]);
    expect(findDuplicates(SEED_FAULTS, (f) => f.fault_id)).toEqual([]);
    expect(findDuplicates(SEED_SYSTEM_MODELS, (m) => m.model_id)).toEqual([]);
    expect(
      findDuplicates(
        SEED_VENDORS.flatMap((v) => v.docs),
        (d) => d.doc_id
      )
    ).toEqual([]);
  });

  it('has zero broken foreign-key references across all collections', () => {
    const userIds = new Set(SEED_USERS.map((u) => u.user_id));
    const vendorIds = new Set(SEED_VENDORS.map((v) => v.vendor_id));
    const deptIds = new Set(SEED_DEPARTMENTS.map((d) => d.dept_id));
    const eqIds = new Set(SEED_EQUIPMENT.map((e) => e.eq_id));
    const tplIds = new Set(SEED_TEMPLATES.map((t) => t.template_id));
    const schedIds = new Set(SEED_SCHEDULES.map((s) => s.sched_id));

    for (const eq of SEED_EQUIPMENT) {
      expect(deptIds.has(eq.dept_id), `EQ ${eq.eq_id} missing dept ${eq.dept_id}`).toBe(true);
      for (const vid of eq.vendor_ids) {
        expect(vendorIds.has(vid), `EQ ${eq.eq_id} missing vendor ${vid}`).toBe(true);
      }
      if (eq.template_id) {
        expect(tplIds.has(eq.template_id), `EQ ${eq.eq_id} missing template ${eq.template_id}`).toBe(true);
      }
    }

    for (const sch of SEED_SCHEDULES) {
      expect(eqIds.has(sch.eq_id), `SCHED ${sch.sched_id} missing eq`).toBe(true);
      expect(tplIds.has(sch.template_id), `SCHED ${sch.sched_id} missing template`).toBe(true);
      expect(userIds.has(sch.assigned_to), `SCHED ${sch.sched_id} missing user`).toBe(true);
      if (sch.vendor_id) {
        expect(vendorIds.has(sch.vendor_id), `SCHED ${sch.sched_id} missing vendor`).toBe(true);
      }
    }

    for (const rec of SEED_RECORDS) {
      expect(eqIds.has(rec.eq_id), `REC ${rec.insp_id} missing eq`).toBe(true);
      expect(tplIds.has(rec.template_id), `REC ${rec.insp_id} missing template`).toBe(true);
      expect(userIds.has(rec.performed_by), `REC ${rec.insp_id} missing user`).toBe(true);
      if (rec.sched_id) {
        expect(schedIds.has(rec.sched_id), `REC ${rec.insp_id} missing sched`).toBe(true);
      }
    }

    for (const f of SEED_FAULTS) {
      expect(f.eq_ids.length).toBeGreaterThan(0);
      for (const eid of f.eq_ids) {
        expect(eqIds.has(eid), `FAULT ${f.fault_id} missing eq ${eid}`).toBe(true);
      }
      if (f.escalation_vendor_id) {
        expect(vendorIds.has(f.escalation_vendor_id), `FAULT ${f.fault_id} missing vendor`).toBe(true);
      }
    }

    for (const m of SEED_SYSTEM_MODELS) {
      for (const eid of m.eq_ids) {
        expect(eqIds.has(eid), `MODEL ${m.model_id} missing eq ${eid}`).toBe(true);
      }
    }
  });

  it('maintains bidirectional consistency between equipment, departments, and vendors', () => {
    for (const eq of SEED_EQUIPMENT) {
      const dept = SEED_DEPARTMENTS.find((d) => d.dept_id === eq.dept_id);
      expect(dept?.eq_ids).toContain(eq.eq_id);
      for (const vid of eq.vendor_ids) {
        const vendor = SEED_VENDORS.find((v) => v.vendor_id === vid);
        expect(vendor?.eq_ids).toContain(eq.eq_id);
      }
    }
  });

  it('uses valid YYYY-MM-DD dates across schedules, archive records, and vendor docs', () => {
    for (const s of SEED_SCHEDULES) {
      expect(s.next_due_date).toMatch(ISO_DATE_RE);
      expect(Number.isNaN(Date.parse(s.next_due_date))).toBe(false);
    }
    for (const r of SEED_RECORDS) {
      expect(r.performed_at).toMatch(ISO_DATE_RE);
      expect(Number.isNaN(Date.parse(r.performed_at))).toBe(false);
    }
    for (const v of SEED_VENDORS) {
      for (const d of v.docs) {
        expect(d.expiry_date).toMatch(ISO_DATE_RE);
        expect(Number.isNaN(Date.parse(d.expiry_date))).toBe(false);
      }
    }
  });
});
