export interface InspectionsListRow {
  id: string;
  title: string;
  freq: string;
  freqClass: string;
  isSigned: boolean;
  hasDraft: boolean;
}

export interface InspectionsExecState {
  formId: string;
  headerTitle: string;
  title: string;
  freq: string;
  freqClass: string;
  params: string[];
  items: string[];
  checked: Record<number, boolean>;
  notes: string;
  sig: string;
  writable: boolean;
  draftStatusText: string;
  checkedCount: number;
  totalCount: number;
  progressPct: number;
  activeTech: string;
  todayStr: string;
  savedRec?: { tech: string; date: string };
}

export interface InspectionsSnapshot {
  stage: 'list' | 'exec';
  headerTitle: string;
  statusSummary: string;
  search: string;
  freqFilter: string;
  totalForms: number;
  rows: InspectionsListRow[];
  exec?: InspectionsExecState;
}

export interface EquipmentCategoryItem {
  id: string;
  label: string;
  icon: string;
  catId?: string;
}

export interface EquipmentTopCategory {
  id: string;
  label: string;
  icon: string;
  preview: string;
}

export interface EquipmentLocationRow {
  index: number;
  name: string;
  detail: string;
}

export interface EquipmentSnapshot {
  pageTitle: string;
  search: string;
  level: 'top' | 'category' | 'locations' | 'search';
  topCategories: EquipmentTopCategory[];
  gridItems: EquipmentCategoryItem[];
  isFourGrid: boolean;
  locations: EquipmentLocationRow[];
}

export interface TeamContactRow {
  personIdx: number;
  favKey: string;
  isFav: boolean;
  name: string;
  phone: string;
  email: string;
  canCall: boolean;
  canWa: boolean;
  canMail: boolean;
  telHref: string;
  waNumber: string;
  isLast: boolean;
}

export interface TeamGroup {
  domain: string;
  items: TeamContactRow[];
}

export interface TeamSnapshot {
  search: string;
  favOnly: boolean;
  groups: TeamGroup[];
}
