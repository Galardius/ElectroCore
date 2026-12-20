import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  buildMobileDataset,
  type MobileCatalogSupplement,
} from '../src/mobile/mobileDataBuilder.ts';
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

describe('buildMobileDataset (unified single source of truth)', () => {
  const dataset = buildMobileDataset({
    equipment: loadJson<EquipmentItem[]>('src/data/equipment.json'),
    contacts: loadJson<ContactEntry[]>('src/data/contacts.json'),
    checklists: loadJson<ChecklistTemplate[]>('src/data/checklists.json'),
    schedules: loadJson<ScheduleQuarter[]>('src/data/schedules.json'),
    troubleshooting: loadJson<TroubleshootingEntry[]>('src/data/troubleshooting.json'),
    catalog: loadJson<MobileCatalogSupplement>('src/data/mobileCatalog.json'),
  });

  it('links each inventory group to exactly one equipment card', () => {
    const cards = dataset.EQ_HIERARCHY.flatMap(category => category.items);
    const groups = cards.filter(card => !card.isBeds).map(card => card.inventoryGroup ?? card.label);
    assert.deepEqual(groups.sort(), [...new Set(dataset.FULL_INVENTORY.map(row => row.group))].sort());
    assert.ok(cards.some(card => card.isBeds) && dataset.FULL_BEDS.length > 0);
  });

  it('derives all 114 equipment inventory records with updated descriptions', () => {
    assert.equal(dataset.FULL_INVENTORY.length, 114);
    const item10 = dataset.FULL_INVENTORY.find((item) => item.num === 10);
    assert.ok(item10);
    assert.ok(item10.desc.includes('×3'));
  });

  it('derives all 26 contacts including 4 technicians, on-call 4507, and verified vendors', () => {
    assert.equal(dataset.TECHNICIANS.length, 4);
    assert.deepEqual(
      dataset.TECHNICIANS.map((t) => t.name),
      ['יוסי', 'שמעון', 'חיים', 'אדיר'],
    );
    assert.equal(dataset.ALL_CONTACTS.length, 26);

    const onCall = dataset.ALL_CONTACTS.find((c) => c.id === 'on-call-duty');
    assert.ok(onCall);
    assert.equal(onCall.phone, '4507');
    assert.equal(onCall.isInternal, true);

    const schindler = dataset.ALL_CONTACTS.find((c) => c.phone === '*4971');
    assert.ok(schindler, 'Schindler star-code contact should be preserved');
    assert.equal(schindler.canCall, true);

    assert.ok(
      dataset.ALL_CONTACTS.some((c) => c.name.includes('כפיר')),
      'Kfir contact should be present',
    );
    assert.ok(
      dataset.ALL_CONTACTS.some((c) => c.name.includes('טרייטל')),
      'Treitel contact should be present',
    );
    assert.ok(
      dataset.ALL_CONTACTS.some((c) => c.name.includes('דיוק') || c.role.includes('Steelco')),
      'Diuk / Steelco contact should be present',
    );
  });

  it('derives all 15 hospital inspection checklists and 79 annual schedule items', () => {
    assert.equal(dataset.MASTER_FORMS.length, 15);
    assert.equal(dataset.SCHEDULE_ITEMS.length, 79);

    const formIds = new Set(dataset.MASTER_FORMS.map((f) => f.id));
    for (const freqMap of Object.values(dataset.GROUP_TO_FORM_MAP)) {
      for (const mappedId of Object.values(freqMap)) {
        assert.ok(formIds.has(mappedId), `Mapped form id ${mappedId} must exist in checklists.json`);
      }
    }
  });

  it('derives all 27 troubleshooting entries including complete fix for #16 HAWO', () => {
    assert.equal(dataset.FAULT_BOOK.length, 27);
    const hawo = dataset.FAULT_BOOK.find((f) => String(f.id) === '16');
    assert.ok(hawo);
    assert.ok(hawo.solution.trim().length > 10, 'Fault #16 should have a complete fix');
  });
});
