import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  validateChecklists,
  validateContacts,
  validateEquipment,
  validateSchedules,
  validateTroubleshooting,
} from '../src/domain/validateData.ts';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  ScheduleQuarter,
  TroubleshootingEntry,
} from '../src/domain/types.ts';

function loadJson<T>(relativePath: string): T {
  const fullPath = resolve(process.cwd(), relativePath);
  return JSON.parse(readFileSync(fullPath, 'utf8')) as T;
}

describe('ElectroCore production JSON datasets', () => {
  it('validates checklists.json with zero errors', () => {
    const data = loadJson<ChecklistTemplate[]>('src/data/checklists.json');
    const result = validateChecklists(data);
    assert.equal(result.valid, true, result.errors.join('\n'));
    assert.ok(data.length > 0);
  });

  it('validates contacts.json with zero errors', () => {
    const data = loadJson<ContactEntry[]>('src/data/contacts.json');
    const result = validateContacts(data);
    assert.equal(result.valid, true, result.errors.join('\n'));
    assert.ok(data.length > 0);
  });

  it('validates equipment.json with zero errors', () => {
    const data = loadJson<EquipmentItem[]>('src/data/equipment.json');
    const result = validateEquipment(data);
    assert.equal(result.valid, true, result.errors.join('\n'));
    assert.ok(data.length > 0);
  });

  it('validates troubleshooting.json with zero errors', () => {
    const data = loadJson<TroubleshootingEntry[]>('src/data/troubleshooting.json');
    const result = validateTroubleshooting(data);
    assert.equal(result.valid, true, result.errors.join('\n'));
    assert.ok(data.length > 0);
  });

  it('validates schedules.json with zero errors and 4 quarters', () => {
    const data = loadJson<ScheduleQuarter[]>('src/data/schedules.json');
    const result = validateSchedules(data);
    assert.equal(result.valid, true, result.errors.join('\n'));
    assert.equal(data.length, 4);
  });
});

describe('validateData error detection', () => {
  it('rejects duplicate ids and empty checklist items', () => {
    const result = validateChecklists([
      { id: 'dup', formCode: 'F-1', title: 'Test 1', location: 'Loc', items: ['Item 1'] },
      { id: 'dup', formCode: '', title: 'Test 2', location: 'Loc', items: [] },
    ]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Duplicate id')));
    assert.ok(result.errors.some((e) => e.includes('formCode')));
    assert.ok(result.errors.some((e) => e.includes('at least one check item')));
  });

  it('rejects invalid equipment qty and missing required fields', () => {
    const result = validateEquipment([
      {
        id: 'eq-bad',
        domain: '',
        group: 'G',
        dept: '',
        name: '',
        qty: Number.NaN,
        vendor: '',
        notes: '',
      },
    ]);
    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 4);
  });
});
