import type { VendorComplianceDoc } from '../types/domain';
import { diffDaysIso, isValidIsoDate } from './clock';

export const DEFAULT_VENDOR_EXPIRY_ALERT_DAYS = 45;

export type VendorDocExpiryState = 'expired' | 'expiring_soon' | 'valid';

export function getVendorDocExpiryState(
  doc: Pick<VendorComplianceDoc, 'expiry_date'>,
  todayIso: string,
  alertDays: number = DEFAULT_VENDOR_EXPIRY_ALERT_DAYS
): VendorDocExpiryState {
  const delta = diffDaysIso(todayIso, doc.expiry_date);
  if (delta < 0) return 'expired';
  if (delta <= alertDays) return 'expiring_soon';
  return 'valid';
}

export function isVendorDocVerified(doc: Pick<VendorComplianceDoc, 'verified' | 'verification_status'>): boolean {
  if (doc.verification_status) {
    return doc.verification_status === 'verified';
  }
  return Boolean(doc.verified);
}

export interface VendorDocValidationResult {
  valid: boolean;
  error?: string;
}

export function validateNewVendorDoc(input: {
  year: number;
  title: string;
  expiry_date: string;
}): VendorDocValidationResult {
  if (!Number.isInteger(input.year) || input.year < 2000 || input.year > 2100) {
    return { valid: false, error: 'יש להזין שנת אישור תקינה (4 ספרות).' };
  }
  if (!input.title.trim()) {
    return { valid: false, error: 'יש להזין שם אישור.' };
  }
  if (!isValidIsoDate(input.expiry_date)) {
    return { valid: false, error: 'יש להזין תאריך פקיעה תקין.' };
  }
  return { valid: true };
}
