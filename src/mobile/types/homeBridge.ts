import type { SheetPayload } from './sheetBridge';
import type { EquipmentSnapshot, InspectionsSnapshot, TeamSnapshot } from './viewsBridge';

export type SearchHitKind =
  | 'card'
  | 'form'
  | 'fault'
  | 'contact'
  | 'task'
  | 'equipment'
  | 'guide';

export interface SearchResultItem {
  id: string;
  kind: SearchHitKind;
  title: string;
  subtitle: string;
  serial?: string;
  formId?: string;
  faultId?: number;
  contactIdx?: number;
  taskId?: string;
  domainId?: string;
}

export interface HomeDraftItem {
  id: string;
  title: string;
  checkedCount: number;
  totalCount: number;
}

export interface HomeRecentItem {
  kind: 'card' | 'form';
  id: string;
  title: string;
  subtitle: string;
}

export interface HomeWeekChip {
  id: string;
  label: string;
  freq: string;
  tooltip: string;
}

export interface HomeWeekRow {
  week: number;
  isCurrent: boolean;
  chips: HomeWeekChip[];
}

export interface HomeWeekTask {
  id: string;
  groupLabel: string;
  title: string;
  assignee?: string;
  freq: string;
  freqLabel: string;
}

export interface HomeSnapshot {
  activeView: string;
  theme: 'light' | 'dark';
  techName: string;
  dateStr: string;
  monthName: string;
  daysInMonth: number;
  year: number;
  doneCount: number;
  dueCount: number;
  progressPct: number;
  hasAlerts: boolean;
  faultCount: number;
  guideCount: number;
  formCount: number;
  drafts: HomeDraftItem[];
  recentItems: HomeRecentItem[];
  monthOverviewLabel: string;
  weekRows: HomeWeekRow[];
  selectedWeek: number;
  isSelectedWeekCurrent: boolean;
  selectedWeekTasks: HomeWeekTask[];
  recentQueries: string[];
}

export interface MobileControllerApi {
  selectView: (view: string) => void;
  goBackOneStep: () => void;
  openEquipmentCardByBarcode: (code: string) => void;
  onScannerClosed: () => void;
  toggleTheme: () => void;
  openProfileSheet: () => void;
  openAlertsSheet: () => void;
  openBarcodeScanner: () => void;
  toggleVoiceSearch: (onTranscript: (text: string) => void) => void;
  search: (query: string) => SearchResultItem[];
  saveSearchQuery: (query: string) => void;
  clearSearchQueries: () => void;
  selectHomeWeek: (week: number) => void;
  jumpToCurrentMonthSchedule: () => void;
  openNewInspection: () => void;
  openInspectionForm: (formId: string) => void;
  setInspSearch: (q: string) => void;
  setInspFreqFilter: (freq: string) => void;
  toggleInspCheck: (idx: number) => void;
  addInspItemNote: (itemNum: number) => void;
  setInspNotes: (notes: string) => void;
  signInspDraft: (dataUrl: string) => void;
  clearInspSignature: () => void;
  openLargeSignatureSheet: () => void;
  saveInspForm: () => void;
  printInspForm: () => void;
  setEqSearch: (q: string) => void;
  openEqTopCat: (catId: string) => void;
  openEqGroup: (groupId: string, catId?: string) => void;
  openEqLocation: (index: number) => void;
  toggleTeamFavOnly: () => void;
  setTeamSearch: (q: string) => void;
  toggleTeamFavorite: (favKey: string, selected: boolean) => void;
  openTeamContact: (personIdx: number) => void;
  openFaultListSheet: () => void;
  openFaultDetailSheet: (faultId: number) => void;
  openGuidesSheet: () => void;
  openRecordsSheet: (prefix?: string) => void;
  openTaskSheet: (taskId: string) => void;
  openDomainSheet: (domainId: string) => void;
  jumpToContact: (contactIdx: number) => void;
  closeSheet: (fromPop?: boolean) => void;
  applyLargeSignature: (dataUrl: string) => void;
  notifyEmptySignature: () => void;
  setTaskAssignee: (taskId: string, assignee: string) => void;
  printSavedRecord: (index: number) => void;
  searchContactByName: (name: string) => void;
  setActiveTechnician: (techId: string) => void;
  enableAutoTheme: () => void;
  mountPwaSettings: (container: HTMLElement) => void;
  copySerial: (serial: string) => void;
  notifyContactAction: (action: string, name: string, val: string) => void;
}

export interface MobileControllerBridge {
  onReady?: (api: MobileControllerApi) => void;
  onViewChange?: (view: string) => void;
  onHomeSnapshot?: (snapshot: HomeSnapshot) => void;
  onInspectionsSnapshot?: (snapshot: InspectionsSnapshot) => void;
  onEquipmentSnapshot?: (snapshot: EquipmentSnapshot) => void;
  onTeamSnapshot?: (snapshot: TeamSnapshot) => void;
  onVoiceStateChange?: (recording: boolean) => void;
  onSheetChange?: (payload: SheetPayload | null) => void;
  isSheetOpen?: () => boolean;
  setScannerOpen?: (open: boolean) => void;
  isScannerOpen?: () => boolean;
}
