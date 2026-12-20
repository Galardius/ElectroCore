import uiText from '../content/ui.he.json';
import type { DomainFilterId, EquipmentItem } from './types';

export interface DomainFilterOption {
  id: DomainFilterId;
  label: string;
}

export type TreatmentKind = 'monthly' | 'quarterly' | 'annual' | 'external' | 'none';

export const DOMAIN_FILTER_OPTIONS: DomainFilterOption[] = [
  { id: 'all', label: uiText.domains.all },
  { id: 'sterilization', label: uiText.domains.sterilization },
  { id: 'kitchen', label: uiText.domains.kitchen },
  { id: 'infrastructure', label: uiText.domains.infrastructure },
  { id: 'departments', label: uiText.domains.departments },
];

const SCHEDULE_GROUP_TO_DOMAIN: Record<string, Exclude<DomainFilterId, 'all'>> = {
  'אוטוקלבים': 'sterilization',
  'מכונות שטיפה MIELE': 'sterilization',
  'ארונות ייבוש': 'sterilization',
  'שוטפי סירים': 'kitchen',
  'ציוד מטבח': 'kitchen',
  'עגלות חימום': 'kitchen',
  'משאבות מים חמים': 'infrastructure',
  'מדחסי אוויר': 'infrastructure',
  'מעליות': 'infrastructure',
  'מיטות חשמליות': 'departments',
  'מנופי הרמת אדם': 'departments',
  'טרמינלים': 'departments',
};

export const GROUP_TO_TEMPLATE_ID: Record<string, string> = {
  'אוטוקלבים': 'autoclave-m',
  'מכונות שטיפה MIELE': 'miele-q',
  'ארונות ייבוש': 'dryers',
  'שוטפי סירים': 'bedpan',
  'ציוד מטבח': 'kitchen',
  'עגלות חימום': 'heating-carts',
  'טרמינלים': 'terminals',
  'משאבות מים חמים': 'pumps',
  'מדחסי אוויר': 'compressors',
  'מיטות חשמליות': 'beds',
  'מנופי הרמת אדם': 'hoists',
};

/** Maps a schedule row group name to one of the 4 operational domains. */
export function getScheduleGroupDomain(group: string): Exclude<DomainFilterId, 'all'> | null {
  return SCHEDULE_GROUP_TO_DOMAIN[group] ?? null;
}

/** Maps an equipment catalog item to one of the 4 operational domains. */
export function getEquipmentDomainFilter(item: EquipmentItem): Exclude<DomainFilterId, 'all'> {
  if (item.domain === 'עיקור ושטיפה') {
    return 'sterilization';
  }
  if (item.domain === 'מטבח ומעלונים' || item.group === 'שוטפי סירים') {
    return 'kitchen';
  }
  if (item.domain === 'אוויר טכני ומים' || item.domain === 'מעליות ומעלונים') {
    return 'infrastructure';
  }
  return 'departments';
}

/** Classifies a schedule cell string into a color-coded treatment kind. */
export function getTreatmentKind(cellText: string): TreatmentKind {
  const text = cellText.trim();
  if (!text || text === '—') {
    return 'none';
  }
  if (
    text.includes('בודק מוסמך') ||
    text.includes('חיצוני') ||
    text.includes('ולידציה') ||
    text.includes('טרייטל')
  ) {
    return 'external';
  }
  if (text.includes('שנתי')) {
    return 'annual';
  }
  if (text.includes('תלת־חודשי') || text.includes('תלת-חודשי')) {
    return 'quarterly';
  }
  if (text.includes('חודשי')) {
    return 'monthly';
  }
  return 'external';
}
