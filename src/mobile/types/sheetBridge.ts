export interface SheetActionCallbacks {
  close: () => void;
  applySignature: (dataUrl: string) => void;
  notifyEmptySignature: () => void;
  openInspectionForm: (formId: string) => void;
  setTaskAssignee: (taskId: string, assignee: string) => void;
  printSavedRecord: (index: number) => void;
  openFaultList: () => void;
  openFaultDetail: (faultId: number) => void;
  openEquipmentCard: (serial: string) => void;
  openRecords: (prefix?: string) => void;
  searchContactByName: (name: string) => void;
  setActiveTechnician: (techId: string) => void;
  toggleTheme: () => void;
  enableAutoTheme: () => void;
  mountPwaSettings: (container: HTMLElement) => void;
  copySerial: (serial: string) => void;
  notifyContactAction: (action: string, name: string, val: string) => void;
}

export interface SignatureSheetPayload {
  kind: 'signature';
  title: string;
  subtitle: string;
  existingSig: string;
}

export interface LocationSheetPayload {
  kind: 'location';
  title: string;
  subtitle: string;
  bedRow?: {
    dept: string;
    elec: number;
    exam: number;
    cribs: number;
    total: number;
    notes?: string;
  };
  serials?: Array<{
    name: string;
    serial: string;
    hasFullCard: boolean;
  }>;
  inventory?: Array<{
    desc: string;
    qty: string | number;
    vendor?: string;
    notes?: string;
  }>;
}

export interface ContactSheetPayload {
  kind: 'contact';
  title: string;
  subtitle: string;
  phones: string[];
  email?: string;
  notes?: string;
  canCall: boolean;
  canWa: boolean;
  canMail: boolean;
  telHref: string;
  waNumber: string;
  contactName: string;
  rawPhone: string;
}

export interface TaskSheetPayload {
  kind: 'task';
  title: string;
  subtitle: string;
  taskId: string;
  freq: string;
  freqLabel: string;
  monthLabel: string;
  assignee: string;
  assignees: string[];
  specText: string;
  linkedForm?: { id: string; tab: string };
}

export interface DomainSheetPayload {
  kind: 'domain';
  title: string;
  subtitle: string;
  items: Array<{
    name: string;
    loc: string;
    vendor: string;
    note: string;
  }>;
}

export interface AlertsSheetPayload {
  kind: 'alerts';
  title: string;
  subtitle: string;
  monthName: string;
  pending: Array<{ id: string; tab: string; freq: string }>;
  completed: Array<{ id: string; tab: string; tech: string; date: string }>;
}

export interface RecordsSheetPayload {
  kind: 'records';
  title: string;
  subtitle: string;
  records: Array<{ index: number; title: string; subtitle: string }>;
}

export interface FaultItem {
  id: number;
  machine: string;
  code?: string;
  dept: string;
  symptom: string;
  solution?: string;
}

export interface FaultListSheetPayload {
  kind: 'fault-list';
  title: string;
  subtitle: string;
  faults: FaultItem[];
}

export interface FaultDetailSheetPayload {
  kind: 'fault-detail';
  title: string;
  subtitle: string;
  symptom: string;
  solution: string;
}

export interface GuidesSheetPayload {
  kind: 'guides';
  title: string;
  subtitle: string;
  guides: Array<{ title: string; text: string }>;
}

export interface ProfileSheetPayload {
  kind: 'profile';
  title: string;
  subtitle: string;
  technicians: Array<{ id: string; name: string }>;
  activeTech: string;
  theme: 'light' | 'dark';
  autoTheme: boolean;
}

export interface EquipmentCardSheetPayload {
  kind: 'equipment-card';
  title: string;
  subtitle: string;
  card: {
    serial: string;
    name: string;
    type: string;
    vendor: string;
    location: string;
    volume: string;
    pairedUnit: string;
    notes: string;
    specs: Array<{ freq: string; cls: string; text: string }>;
  };
  faults: Array<{ code?: string; symptom: string; solution: string }>;
}

export type SheetPayload =
  | SignatureSheetPayload
  | LocationSheetPayload
  | ContactSheetPayload
  | TaskSheetPayload
  | DomainSheetPayload
  | AlertsSheetPayload
  | RecordsSheetPayload
  | FaultListSheetPayload
  | FaultDetailSheetPayload
  | GuidesSheetPayload
  | ProfileSheetPayload
  | EquipmentCardSheetPayload;
