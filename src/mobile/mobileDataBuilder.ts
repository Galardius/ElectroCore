import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  ScheduleQuarter,
  TroubleshootingEntry,
} from '../domain/types.ts';

export interface MobileTechnician {
  id: string;
  name: string;
  initial: string;
  role: string;
  phone: string;
}

export interface MobileContactItem {
  id: string;
  name: string;
  role: string;
  phone: string;
  altPhones?: string[];
  email?: string;
  notes?: string;
  canCall: boolean;
  canWa: boolean;
  canMail: boolean;
  waDigits?: string;
  isTeam?: boolean;
  isInternal?: boolean;
}

export interface MobileContactGroup {
  domain: string;
  icon: string;
  items: MobileContactItem[];
}

export interface MobileScheduleItem {
  id: string;
  month: number;
  group: string;
  title: string;
  freq: 'm' | 'q' | 'y' | 'x';
  weeks: number[];
  weekLabel: string;
  assignee: string;
}

export interface MobileInventoryItem {
  num: number;
  domain: string;
  group: string;
  location: string;
  desc: string;
  qty: number;
  vendor: string;
  notes: string;
}

export interface MobileFaultItem {
  id: number | string;
  dept: string;
  machine: string;
  code: string;
  symptom: string;
  solution: string;
}

export interface MobileFormTemplate {
  id: string;
  formCode: string;
  tab: string;
  title: string;
  location: string;
  freq: string;
  week: string;
  colHeader: string;
  items: string[];
  params: string[];
  split?: boolean;
  compact?: boolean;
}

export interface MobileSerialItem {
  num: number;
  type: string;
  name: string;
  location: string;
  vol: string;
  serial: string;
  vendor: string;
}

export interface MobileBedRow {
  num: number;
  dept: string;
  elec: number;
  exam: number;
  cribs: number;
  total: number;
  notes: string;
}

export interface MobileEquipmentCard {
  serial: string;
  name: string;
  type: string;
  vendor: string;
  location: string;
  volume: string;
  pairedUnit: string;
  notes: string;
  specs: Array<{
    freq: string;
    cls: string;
    text: string;
  }>;
}

export interface MobileCatalogSupplement {
  serials: MobileSerialItem[];
  beds: MobileBedRow[];
  equipmentCards: Record<string, MobileEquipmentCard>;
  specsMap: Record<string, string>;
  checklistsMap: Record<string, string[]>;
  defaultAssignee: Record<string, string>;
  equipmentDomains: Array<{
    id: string;
    name: string;
    icon: string;
    count: number;
    desc: string;
    groups: string[];
  }>;
  eqHierarchy: Array<{
    id: string;
    label: string;
    icon: string;
    bg: string;
    color: string;
    items: Array<{
      id: string;
      label: string;
      icon: string;
      bg: string;
      color: string;
      isBeds?: boolean;
      inventoryGroup?: string;
    }>;
  }>;
  groupToFormMap: Record<string, Record<string, string>>;
  shortGroupLabel: Record<string, string>;
  helpGuides: Array<[string, string]>;
}

export interface MobileDataset {
  TECHNICIANS: MobileTechnician[];
  TEAM_CONTACTS: MobileContactItem[];
  CONTACT_GROUPS: MobileContactGroup[];
  ALL_CONTACTS: MobileContactItem[];
  SCHEDULE_ITEMS: MobileScheduleItem[];
  FULL_INVENTORY: MobileInventoryItem[];
  FAULT_BOOK: MobileFaultItem[];
  MASTER_FORMS: MobileFormTemplate[];
  FULL_SERIALS: MobileSerialItem[];
  FULL_BEDS: MobileBedRow[];
  EQUIPMENT_FULL_CARDS: Record<string, MobileEquipmentCard>;
  SPECS_MAP: Record<string, string>;
  CHECKLISTS_MAP: Record<string, string[]>;
  DEFAULT_ASSIGNEE: Record<string, string>;
  EQUIPMENT_DOMAINS: MobileCatalogSupplement['equipmentDomains'];
  EQ_HIERARCHY: MobileCatalogSupplement['eqHierarchy'];
  GROUP_TO_FORM_MAP: Record<string, Record<string, string>>;
  SHORT_GROUP_LABEL: Record<string, string>;
  HELP_GUIDES: MobileCatalogSupplement['helpGuides'];
}

export interface MobileDatasetInput {
  equipment: EquipmentItem[];
  contacts: ContactEntry[];
  checklists: ChecklistTemplate[];
  schedules: ScheduleQuarter[];
  troubleshooting: TroubleshootingEntry[];
  catalog: MobileCatalogSupplement;
}

const CONTACT_DOMAIN_ORDER: Array<{ domain: string; icon: string }> = [
  { domain: 'צוות אלקטרו-מכניקה', icon: 'hard-hat' },
  { domain: 'מעליות ומעלונים', icon: 'elevator' },
  { domain: 'עיקור וחיטוי', icon: 'thermometer-sun' },
  { domain: 'תשתיות', icon: 'settings-2' },
  { domain: 'מחלקות', icon: 'hospital' },
  { domain: 'מטבח', icon: 'chef-hat' },
];

function mapContactCategoryToDomain(entry: ContactEntry): string {
  const cat = (entry.category ?? '').trim();
  if (cat === 'צוות אלקטרו-מכניקה') return 'צוות אלקטרו-מכניקה';
  if (cat === 'מעליות' || cat === 'מעלונים') return 'מעליות ומעלונים';
  if (cat === 'עיקור ושטיפה' || cat === 'כללי') return 'עיקור וחיטוי';
  if (cat === 'אוויר טכני') return 'תשתיות';
  if (cat === 'ציוד במחלקות' || cat === 'חלוקת מזון') return 'מחלקות';
  if (cat === 'מטבח') return 'מטבח';
  return 'עיקור וחיטוי';
}

function splitPhoneNumbers(raw: string): { primary: string; alts: string[] } {
  const parts = raw
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    primary: parts[0] ?? raw.trim(),
    alts: parts.slice(1),
  };
}

function deriveWhatsappDigits(entry: ContactEntry, primaryPhone: string): string | undefined {
  const explicit = (entry.whatsapp ?? '').replace(/\D/g, '');
  if (explicit && !/^0+$/.test(explicit) && !/^9720+$/.test(explicit)) {
    return explicit;
  }
  const clean = primaryPhone.replace(/\D/g, '');
  if (/^05\d{8}$/.test(clean)) {
    return `972${clean.slice(1)}`;
  }
  return undefined;
}

function parseWeekMeta(text: string): { weeks: number[]; weekLabel: string } {
  const match = text.match(/שבוע\s*(\d+)/);
  if (match) {
    const w = Number(match[1]);
    return { weeks: [w], weekLabel: `שבוע ${w}` };
  }
  if (text.includes('ניקוי כימי') || text.includes('ולידציה')) {
    return { weeks: [1, 2, 3], weekLabel: 'שבועות 1–3' };
  }
  if (text.includes('בודק מוסמך')) {
    return { weeks: [1, 2, 3, 4], weekLabel: 'תיאום חודשי' };
  }
  return { weeks: [1], weekLabel: 'שבוע 1' };
}

function classifyScheduleCell(
  cell: string,
): Array<{ title: string; freq: 'm' | 'q' | 'y' | 'x'; weeks: number[]; weekLabel: string }> {
  const text = cell.trim();
  if (!text || text === '—') return [];

  // Split known combined schedule cells into distinct operational tasks
  if (text.includes('חודשי + בודק מוסמך')) {
    const wk = parseWeekMeta(text);
    return [
      { title: 'ביקורת חודשית', freq: 'm', ...wk },
      { title: 'בודק מוסמך שנתי', freq: 'x', ...wk },
    ];
  }
  if (text.includes('ניקוי כימי') && text.includes('+ חודשי')) {
    return [
      { title: 'ניקוי כימי 11/12/13 (יניר)', freq: 'x', weeks: [1, 2, 3], weekLabel: 'שבועות 1–3' },
      { title: 'ביקורת חודשית', freq: 'm', weeks: [4], weekLabel: 'שבוע 4' },
    ];
  }
  if (text.includes('ולידציה') && text.includes('+ חודשי')) {
    return [
      { title: 'ולידציה שנתית 11/12/13', freq: 'x', weeks: [1, 2, 3], weekLabel: 'שבועות 1–3' },
      { title: 'ביקורת חודשית', freq: 'm', weeks: [4], weekLabel: 'שבוע 4' },
    ];
  }
  if (text.includes('·')) {
    return text.split('·').flatMap((part) => classifyScheduleCell(part));
  }

  const wk = parseWeekMeta(text);
  if (text.includes('שנתי יגב')) {
    return [{ title: 'טיפול מונע שנתי (יגב)', freq: 'x', ...wk }];
  }
  if (text.includes('בודק מוסמך')) {
    return [{ title: 'בדיקת בטיחות בודק מוסמך', freq: 'x', ...wk }];
  }
  if (text.includes('מסננים')) {
    return [{ title: 'החלפת מסנני מים', freq: 'q', ...wk }];
  }
  if (text.includes('שנתי')) {
    return [{ title: 'ביקורת שנתית', freq: 'y', ...wk }];
  }
  if (text.includes('תלת־חודשי') || text.includes('תלת-חודשי')) {
    return [{ title: 'טיפול תלת־חודשי', freq: 'q', ...wk }];
  }
  if (text.includes('חודשי')) {
    return [{ title: 'ביקורת חודשית', freq: 'm', ...wk }];
  }

  const afterPipe = text.includes('|') ? text.split('|')[1]?.trim() || text : text;
  return [{ title: afterPipe, freq: 'x', ...wk }];
}

/**
 * Builds the complete mobile view dataset strictly from the canonical src/data/*.json files
 * plus supplementary non-overlapping metadata (serials, beds, specs, hierarchy).
 */
export function buildMobileDataset(input: MobileDatasetInput): MobileDataset {
  const { equipment, contacts, checklists, schedules, troubleshooting, catalog } = input;

  // 1. Technicians & Contacts (single source of truth: src/data/contacts.json)
  const teamEntries = contacts.filter((c) => c.category === 'צוות אלקטרו-מכניקה');
  const TECHNICIANS: MobileTechnician[] = teamEntries
    .filter((c) => c.id !== 'on-call-duty' && c.name)
    .map((c) => {
      const name = c.name!.trim();
      return {
        id: name,
        name,
        initial: name.slice(0, 1),
        role: c.role,
        phone: splitPhoneNumbers(c.phone).primary,
      };
    });

  const mappedContacts: Array<{ domain: string; item: MobileContactItem }> = contacts.map((c) => {
    const { primary, alts } = splitPhoneNumbers(c.phone);
    const waDigits = deriveWhatsappDigits(c, primary);
    const isTeam = c.category === 'צוות אלקטרו-מכניקה';
    const isInternal = c.id === 'on-call-duty' || /^\d{3,5}$/.test(primary);
    return {
      domain: mapContactCategoryToDomain(c),
      item: {
        id: c.id,
        name: c.name?.trim() || c.company?.trim() || c.role,
        role: c.role,
        phone: primary,
        altPhones: alts.length > 0 ? alts : undefined,
        email: c.email,
        notes: c.notes,
        canCall: Boolean(primary),
        canWa: Boolean(waDigits),
        canMail: Boolean(c.email?.trim()),
        waDigits,
        isTeam,
        isInternal,
      },
    };
  });

  const CONTACT_GROUPS: MobileContactGroup[] = CONTACT_DOMAIN_ORDER.map(({ domain, icon }) => ({
    domain,
    icon,
    items: mappedContacts.filter((m) => m.domain === domain).map((m) => m.item),
  })).filter((g) => g.items.length > 0);

  const ALL_CONTACTS = CONTACT_GROUPS.flatMap((g) => g.items);
  const TEAM_CONTACTS =
    CONTACT_GROUPS.find((g) => g.domain === 'צוות אלקטרו-מכניקה')?.items ?? [];

  // 2. Inventory (single source of truth: src/data/equipment.json)
  const FULL_INVENTORY: MobileInventoryItem[] = equipment.map((item, idx) => ({
    num: Number.isFinite(Number(item.id)) ? Number(item.id) : idx + 1,
    domain: item.domain,
    group: item.group,
    location: item.dept,
    desc: item.name,
    qty: item.qty,
    vendor: item.vendor,
    notes: item.notes,
  }));

  // 3. Troubleshooting (single source of truth: src/data/troubleshooting.json)
  const FAULT_BOOK: MobileFaultItem[] = troubleshooting.map((entry) => ({
    id: Number.isFinite(Number(entry.id)) ? Number(entry.id) : entry.id,
    dept: entry.deptLabel || entry.dept,
    machine: entry.title,
    code: entry.code,
    symptom: entry.meta,
    solution: entry.fix,
  }));

  // 4. Master Forms (single source of truth: src/data/checklists.json)
  const MASTER_FORMS: MobileFormTemplate[] = checklists.map((tpl) => ({
    id: tpl.id,
    formCode: tpl.formCode,
    tab: tpl.tab ?? tpl.title,
    title: tpl.title,
    location: tpl.location,
    freq: tpl.freq ?? 'תקופתי',
    week: tpl.week ?? 'שבוע 1',
    colHeader: tpl.colHeader ?? 'סעיף בדיקה',
    items: tpl.items,
    params: tpl.params ?? [],
    split: tpl.split,
    compact: tpl.compact,
  }));

  // 5. Schedule Items (single source of truth: src/data/schedules.json)
  const SCHEDULE_ITEMS: MobileScheduleItem[] = [];
  let seq = 0;
  schedules.forEach((quarter, qIdx) => {
    for (let mOffset = 0; mOffset < 3; mOffset++) {
      const monthIdx = qIdx * 3 + mOffset;
      for (const row of quarter.rows) {
        const cell = row.months[mOffset] ?? '—';
        const parsedTasks = classifyScheduleCell(cell);
        for (const task of parsedTasks) {
          SCHEDULE_ITEMS.push({
            id: `s_${monthIdx}_${seq++}`,
            month: monthIdx,
            group: row.group,
            title: task.title,
            freq: task.freq,
            weeks: task.weeks,
            weekLabel: task.weekLabel,
            assignee: catalog.defaultAssignee[row.group] ?? TECHNICIANS[0]?.name ?? 'יוסי',
          });
        }
      }
    }
  });

  return {
    TECHNICIANS,
    TEAM_CONTACTS,
    CONTACT_GROUPS,
    ALL_CONTACTS,
    SCHEDULE_ITEMS,
    FULL_INVENTORY,
    FAULT_BOOK,
    MASTER_FORMS,
    FULL_SERIALS: catalog.serials,
    FULL_BEDS: catalog.beds,
    EQUIPMENT_FULL_CARDS: catalog.equipmentCards,
    SPECS_MAP: catalog.specsMap,
    CHECKLISTS_MAP: catalog.checklistsMap,
    DEFAULT_ASSIGNEE: catalog.defaultAssignee,
    EQUIPMENT_DOMAINS: catalog.equipmentDomains,
    EQ_HIERARCHY: catalog.eqHierarchy,
    GROUP_TO_FORM_MAP: catalog.groupToFormMap,
    SHORT_GROUP_LABEL: catalog.shortGroupLabel,
    HELP_GUIDES: catalog.helpGuides,
  };
}
