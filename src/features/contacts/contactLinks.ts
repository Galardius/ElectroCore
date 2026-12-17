export interface TelLinkItem {
  display: string;
  href: string;
}

/**
 * Splits multi-number contact strings (e.g. "*4971 / 03-7214400") into
 * separate dialable tel: links while filtering out dummy all-zero entries.
 */
export function extractTelLinks(rawPhone: string): TelLinkItem[] {
  if (!rawPhone.trim()) return [];

  const parts = rawPhone
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);

  const results: TelLinkItem[] = [];

  for (const part of parts) {
    const dialable = part.replace(/[^\d+*#]/g, '');
    const digitsOnly = dialable.replace(/\D/g, '');
    if (!digitsOnly || /^0+$/.test(digitsOnly)) {
      continue;
    }
    results.push({
      display: part,
      href: `tel:${dialable}`,
    });
  }

  return results;
}

/**
 * Validates and formats a WhatsApp number, returning null for empty or
 * dummy all-zero numbers (including 972000000000).
 */
export function extractWhatsappHref(rawWhatsapp?: string): string | null {
  if (!rawWhatsapp) return null;
  const digits = rawWhatsapp.replace(/\D/g, '');
  if (!digits || /^(?:972)?0+$/.test(digits)) {
    return null;
  }
  return `https://wa.me/${digits}`;
}
