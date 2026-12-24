export type EquipmentStatus = 'active' | 'maintenance' | 'down';

export type ScheduleType = 'internal' | 'external';

export type ScheduleFrequency = 'חודשי' | 'רבעוני' | 'חצי-שנתי' | 'שנתי' | '14 חודשים';

export type SchedulingPolicy = 'fixed_calendar' | 'floating';

export type InspectionStatus = 'draft' | 'signed_archived';

export type InspectionResult = 'passed' | 'passed_with_issues';

export type InspectionKind = 'scheduled' | 'ad_hoc';

export type TemplateMode = 'single_equipment' | 'fleet_round';

export type UserRole = 'admin' | 'manager' | 'technician' | 'viewer';

export type CorrectiveActionStatus = 'open' | 'in_progress' | 'pending_approval' | 'closed';

export type VendorDocVerificationStatus = 'unverified' | 'verified' | 'rejected';

export interface EquipmentSpecItem {
  freq: string;
  level: 'm' | 'q' | 'y' | 'x';
  text: string;
}

export interface Equipment {
  eq_id: string; // e.g. 'AC-11'
  serial?: string; // e.g. '17120550'
  qr_code: string; // e.g. 'MX-AC-11-17120550'
  name: string;
  category: string; // e.g. 'עיקור ושטיפה'
  group: string; // e.g. 'אוטוקלבים'
  location: string;
  dept_id: string;
  vendor_ids: string[];
  status: EquipmentStatus;
  volume?: string;
  paired_unit?: string;
  notes?: string;
  specs: EquipmentSpecItem[];
  template_id?: string;
}

export interface MaintenanceSchedule {
  sched_id: string;
  eq_id: string;
  title: string;
  type: ScheduleType;
  frequency: ScheduleFrequency;
  frequency_days: number;
  scheduling_policy?: SchedulingPolicy; // Default: 'fixed_calendar'
  next_due_date: string; // YYYY-MM-DD
  vendor_id?: string;
  template_id: string;
  assigned_to: string; // user_id
  notes?: string;
}

export interface InspectionChecklistAnswer {
  item: string;
  status: 'pending' | 'ok' | 'issue' | 'na';
  note?: string;
}

export interface InspectionRecord {
  insp_id: string;
  sched_id?: string;
  eq_id: string;
  template_id: string;
  title: string;
  performed_by: string; // user_id
  performed_at: string; // YYYY-MM-DD
  performed_at_iso?: string; // Full ISO timestamp
  inspection_kind?: InspectionKind;
  results: InspectionChecklistAnswer[];
  notes: string;
  signature_data_url: string;
  status: InspectionStatus; // Signing/archival state (separate from result)
  result?: InspectionResult; // Passed vs Passed with issues
  corrective_action_id?: string;
  archive_ref: string; // e.g. 'ARC-2026-0041'
}

export interface CorrectiveAction {
  ca_id: string;
  eq_id: string;
  insp_id: string;
  sched_id?: string;
  title: string;
  defect_items: string[];
  notes: string;
  status: CorrectiveActionStatus;
  created_at: string; // YYYY-MM-DD
  created_by: string; // user_id
  assigned_to?: string; // user_id
  resolution_notes?: string;
  closed_at?: string;
  closed_by?: string;
}

export interface ReturnToServiceRecord {
  rts_id: string;
  eq_id: string;
  previous_status: EquipmentStatus;
  new_status: EquipmentStatus;
  approved_by: string; // user_id
  approved_at: string; // ISO timestamp
  reason: string;
  linked_insp_id?: string;
  linked_ca_id?: string;
}

export interface FaultGuide {
  fault_id: string;
  eq_ids: string[];
  model_type: string;
  dept: string;
  code: string;
  symptom: string;
  steps: string[];
  parts: string[];
  escalation_vendor_id?: string;
}

export interface VendorComplianceDoc {
  doc_id: string;
  year: number;
  title: string;
  expiry_date: string; // YYYY-MM-DD
  file_label: string;
  verified: boolean;
  verification_status?: VendorDocVerificationStatus;
  verified_by?: string;
  verified_at?: string;
}

export interface Vendor {
  vendor_id: string;
  name: string;
  domain: string;
  role: string;
  contact_person?: string;
  phone: string;
  can_wa: boolean;
  eq_ids: string[];
  docs: VendorComplianceDoc[];
}

export interface DepartmentContact {
  dept_id: string;
  name: string;
  building?: string;
  head_name: string;
  head_nurse: string;
  ext: string;
  phone: string;
  eq_ids: string[];
  beds_summary?: string;
}

export interface User {
  user_id: string;
  name: string;
  initial: string;
  role: UserRole;
  title: string;
  phone: string;
}

export interface InspectionTemplate {
  template_id: string;
  tab: string;
  title: string;
  frequency: string;
  mode?: TemplateMode; // Supports both 'single_equipment' and 'fleet_round'
  items: string[];
  mandatory_item_indices?: number[];
  critical_item_indices?: number[];
  require_na_justification?: boolean;
}

export interface SystemModel {
  model_id: string;
  eq_ids: string[];
  category: string;
  title: string;
  subtitle: string;
  simulator_kind: 'autoclave' | 'compressor' | 'hotwater';
  description: string;
  training_steps: string[];
  safety_notes: string[];
}

export type AlertSeverity =
  | 'overdue_locked'
  | 'open_defect'
  | 'upcoming'
  | 'vendor_expired'
  | 'vendor_expiring';

export interface DerivedAlert {
  alert_id: string;
  sched_id?: string;
  ca_id?: string;
  vendor_id?: string;
  doc_id?: string;
  eq_id?: string;
  severity: AlertSeverity;
  days_delta: number; // negative = overdue/expired days, positive = days until due
  title: string;
  due_date: string;
  assigned_to?: string;
  type?: ScheduleType;
}

export type AppView =
  | 'home'
  | 'schedule'
  | 'equipment'
  | 'inspections'
  | 'faults'
  | 'vendors'
  | 'departments'
  | 'knowledge';
