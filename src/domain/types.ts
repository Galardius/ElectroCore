import type { ReactNode } from 'react';

export type ThemeMode = 'dark' | 'light';

export type RouteId =
  | 'home'
  | 'maintenance'
  | 'inspection'
  | 'equipment'
  | 'guides'
  | 'contacts'
  | 'simulators';

export type DomainFilterId =
  | 'all'
  | 'sterilization'
  | 'kitchen'
  | 'infrastructure'
  | 'departments';

export interface NavItem {
  id: RouteId;
  label: string;
}

export interface DockAction {
  id: string;
  label: string;
  accent?: boolean;
  icon?: ReactNode;
  onClick: () => void;
}

export interface ChecklistTemplate {
  id: string;
  formCode: string;
  title: string;
  location: string;
  items: string[];
}

export interface ContactEntry {
  id: string;
  role: string;
  phone: string;
  whatsapp?: string;
  name?: string;
  company?: string;
  category?: string;
  mobile?: string;
  email?: string;
  notes?: string;
}

export interface EquipmentItem {
  id: string;
  domain: string;
  group: string;
  dept: string;
  name: string;
  qty: number;
  vendor: string;
  notes: string;
}

export interface TroubleshootingEntry {
  id: string;
  code: string;
  title: string;
  dept: string;
  deptLabel: string;
  meta: string;
  fix: string;
}

export interface ScheduleRow {
  group: string;
  months: string[];
}

export interface ScheduleQuarter {
  id: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  label: string;
  months: string[];
  rows: ScheduleRow[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
