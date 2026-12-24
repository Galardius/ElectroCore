/**
 * Helpers for validating dialable phone numbers vs. descriptive coordination text
 * (e.g., "תיאום דרך מנהל תחום").
 */

const DIALABLE_CHARS_RE = /^[\d\s\-+*#()]+$/;

export function isDialablePhone(phone: string | undefined | null): boolean {
  if (!phone) return false;
  const trimmed = phone.trim();
  if (!trimmed || !DIALABLE_CHARS_RE.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 3;
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/\s+/g, '')}`;
}
