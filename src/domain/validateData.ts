import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  ScheduleQuarter,
  TroubleshootingEntry,
  ValidationResult,
} from './types';

function assertUniqueIds(records: Array<{ id: string }>, datasetName: string): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const record of records) {
    if (!record.id || !record.id.trim()) {
      errors.push(`[${datasetName}] Entry is missing a non-empty "id".`);
      continue;
    }
    if (seen.has(record.id)) {
      errors.push(`[${datasetName}] Duplicate id detected: "${record.id}".`);
    }
    seen.add(record.id);
  }

  return errors;
}

export function validateChecklists(data: ChecklistTemplate[]): ValidationResult {
  const errors = assertUniqueIds(data, 'checklists.json');

  for (const tpl of data) {
    if (!tpl.formCode?.trim()) {
      errors.push(`[checklists.json] "${tpl.id}" is missing "formCode".`);
    }
    if (!tpl.title?.trim()) {
      errors.push(`[checklists.json] "${tpl.id}" is missing "title".`);
    }
    if (!Array.isArray(tpl.items) || tpl.items.length === 0) {
      errors.push(`[checklists.json] "${tpl.id}" must contain at least one check item.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateContacts(data: ContactEntry[]): ValidationResult {
  const errors = assertUniqueIds(data, 'contacts.json');

  for (const entry of data) {
    if (!entry.role?.trim()) {
      errors.push(`[contacts.json] "${entry.id}" is missing "role".`);
    }
    if (!entry.phone?.trim()) {
      errors.push(`[contacts.json] "${entry.id}" is missing "phone".`);
    }
    if (entry.name !== undefined && !entry.name.trim()) {
      errors.push(`[contacts.json] "${entry.id}" has an empty "name".`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateEquipment(data: EquipmentItem[]): ValidationResult {
  const errors = assertUniqueIds(data, 'equipment.json');

  for (const item of data) {
    if (!item.name?.trim()) {
      errors.push(`[equipment.json] "${item.id}" is missing "name".`);
    }
    if (!item.domain?.trim()) {
      errors.push(`[equipment.json] "${item.id}" is missing "domain".`);
    }
    if (!item.dept?.trim()) {
      errors.push(`[equipment.json] "${item.id}" is missing "dept".`);
    }
    if (typeof item.qty !== 'number' || Number.isNaN(item.qty)) {
      errors.push(`[equipment.json] "${item.id}" has invalid "qty".`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateTroubleshooting(data: TroubleshootingEntry[]): ValidationResult {
  const errors = assertUniqueIds(data, 'troubleshooting.json');

  for (const entry of data) {
    if (typeof entry.code !== 'string') {
      errors.push(`[troubleshooting.json] "${entry.id}" has invalid "code".`);
    }
    if (!entry.title?.trim()) {
      errors.push(`[troubleshooting.json] "${entry.id}" is missing "title".`);
    }
    if (!entry.fix?.trim()) {
      errors.push(`[troubleshooting.json] "${entry.id}" is missing "fix".`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateSchedules(data: ScheduleQuarter[]): ValidationResult {
  const errors = assertUniqueIds(data, 'schedules.json');

  for (const quarter of data) {
    if (!quarter.label?.trim()) {
      errors.push(`[schedules.json] "${quarter.id}" is missing "label".`);
    }
    if (!Array.isArray(quarter.months) || quarter.months.length !== 3) {
      errors.push(`[schedules.json] "${quarter.id}" must contain 3 months.`);
    }
    if (!Array.isArray(quarter.rows) || quarter.rows.length === 0) {
      errors.push(`[schedules.json] "${quarter.id}" must contain at least one row.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
