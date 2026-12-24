import { DEFAULT_VENDOR_EXPIRY_ALERT_DAYS } from '../domain/vendorCompliance';
import type {
  CorrectiveAction,
  Equipment,
  InspectionRecord,
  MaintenanceSchedule,
  ReturnToServiceRecord,
  Vendor,
} from '../types/domain';

export const CURRENT_SCHEMA_VERSION = 2;

export interface DomainPersistedState {
  schemaVersion: number;
  equipment: Equipment[];
  schedules: MaintenanceSchedule[];
  records: InspectionRecord[];
  vendors: Vendor[];
  correctiveActions: CorrectiveAction[];
  rtsHistory: ReturnToServiceRecord[];
  vendorAlertDays: number;
}

export interface UiPrefsState {
  currentUserId: string;
  theme: 'light' | 'dark';
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function hasStringField(obj: unknown, field: string): boolean {
  return isObject(obj) && typeof obj[field] === 'string' && obj[field].length > 0;
}

/**
 * Strict runtime validator for persisted domain state.
 * Rejects partial states (e.g. {"equipment":[],"schedules":[]}) that would otherwise
 * cause White Screen crashes when records/vendors are missing or malformed.
 */
export function validateDomainState(raw: unknown): raw is Partial<DomainPersistedState> & {
  equipment: Equipment[];
  schedules: MaintenanceSchedule[];
  records: InspectionRecord[];
  vendors: Vendor[];
} {
  if (!isObject(raw)) return false;

  if (
    !Array.isArray(raw.equipment) ||
    !Array.isArray(raw.schedules) ||
    !Array.isArray(raw.records) ||
    !Array.isArray(raw.vendors)
  ) {
    return false;
  }

  // Validate essential primary keys on every item so corrupt entries fail safely
  if (!raw.equipment.every((e) => hasStringField(e, 'eq_id') && hasStringField(e, 'name'))) {
    return false;
  }
  if (!raw.schedules.every((s) => hasStringField(s, 'sched_id') && hasStringField(s, 'eq_id'))) {
    return false;
  }
  if (!raw.records.every((r) => hasStringField(r, 'insp_id') && hasStringField(r, 'eq_id'))) {
    return false;
  }
  if (!raw.vendors.every((v) => hasStringField(v, 'vendor_id') && hasStringField(v, 'name'))) {
    return false;
  }

  return true;
}

export function hydrateDomainState(
  valid: Partial<DomainPersistedState> & {
    equipment: Equipment[];
    schedules: MaintenanceSchedule[];
    records: InspectionRecord[];
    vendors: Vendor[];
  }
): DomainPersistedState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    equipment: valid.equipment,
    schedules: valid.schedules,
    records: valid.records,
    vendors: valid.vendors,
    correctiveActions: Array.isArray(valid.correctiveActions) ? valid.correctiveActions : [],
    rtsHistory: Array.isArray(valid.rtsHistory) ? valid.rtsHistory : [],
    vendorAlertDays:
      typeof valid.vendorAlertDays === 'number' && valid.vendorAlertDays >= 1 && valid.vendorAlertDays <= 365
        ? valid.vendorAlertDays
        : DEFAULT_VENDOR_EXPIRY_ALERT_DAYS,
  };
}
