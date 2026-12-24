import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LocalDemoAuthProvider } from '../auth/authProvider';
import {
  SEED_DEPARTMENTS,
  SEED_EQUIPMENT,
  SEED_FAULTS,
  SEED_RECORDS,
  SEED_SCHEDULES,
  SEED_SYSTEM_MODELS,
  SEED_TEMPLATES,
  SEED_USERS,
  SEED_VENDORS,
} from '../data/seedData';
import {
  diffDaysIso,
  getNowIsoTimestamp,
  getTodayIsoJerusalem,
  isValidIsoDate,
  msUntilNextMidnightJerusalem,
} from '../domain/clock';
import {
  deriveInspectionResult,
  getEquipmentStatusAfterInspection,
  validateInspectionSubmission,
} from '../domain/inspectionRules';
import {
  canManageSystemData,
  canAddVendorDoc,
  canApproveReturnFromDown,
  canAssignSchedule,
  canCloseCorrectiveAction,
  canPerformInspection,
  canRescheduleTask,
  canReturnFromMaintenance,
  canSelectOtherPerformer,
  canSetEquipmentDownOrMaintenance,
  canVerifyVendorDoc,
} from '../domain/permissions';
import { calculateNextDueDate } from '../domain/scheduleMath';
import {
  DEFAULT_VENDOR_EXPIRY_ALERT_DAYS,
  getVendorDocExpiryState,
  validateNewVendorDoc,
} from '../domain/vendorCompliance';
import {
  DOMAIN_STORAGE_KEY,
  UI_PREFS_STORAGE_KEY,
  exportBackupJson,
  loadDomainState,
  loadUiPrefs,
  parseBackupJson,
  saveDomainState,
  saveUiPrefs,
} from '../storage/localRepository';
import {
  CURRENT_SCHEMA_VERSION,
  hydrateDomainState,
  validateDomainState,
} from '../storage/schema';
import type { DomainPersistedState, UiPrefsState } from '../storage/schema';
import type {
  AppView,
  CorrectiveAction,
  DepartmentContact,
  DerivedAlert,
  Equipment,
  EquipmentStatus,
  FaultGuide,
  InspectionChecklistAnswer,
  InspectionKind,
  InspectionRecord,
  InspectionTemplate,
  MaintenanceSchedule,
  ReturnToServiceRecord,
  SchedulingPolicy,
  SystemModel,
  User,
  Vendor,
  VendorComplianceDoc,
} from '../types/domain';

export interface ActiveInspectionSession {
  sched_id?: string;
  eq_id: string;
  template_id: string;
  title: string;
  inspection_kind?: InspectionKind;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface MechanixContextValue {
  todayIso: string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  mobilePreview: boolean;
  toggleMobilePreview: () => void;

  storageNotice: string | null;
  dismissStorageNotice: () => void;
  exportBackup: (previous?: boolean) => string | null;
  importBackup: (rawJson: string) => ActionResult;

  activeView: AppView;
  setActiveView: (v: AppView) => void;

  currentUser: User;
  setCurrentUserId: (id: string) => void;
  users: User[];
  equipment: Equipment[];
  schedules: MaintenanceSchedule[];
  records: InspectionRecord[];
  correctiveActions: CorrectiveAction[];
  rtsHistory: ReturnToServiceRecord[];
  vendorAlertDays: number;
  templates: InspectionTemplate[];
  faults: FaultGuide[];
  vendors: Vendor[];
  departments: DepartmentContact[];
  systemModels: SystemModel[];

  // Derived Notification Bell (Single Source of Truth)
  alerts: DerivedAlert[];
  overdueAlerts: DerivedAlert[];
  openDefectAlerts: DerivedAlert[];
  upcomingAlerts: DerivedAlert[];
  vendorAlerts: DerivedAlert[];

  // Cross-linked global overlays
  selectedEqId: string | null;
  openEquipment: (eqId: string) => void;
  closeEquipment: () => void;

  activeInspection: ActiveInspectionSession | null;
  startInspection: (session: ActiveInspectionSession) => void;
  closeInspection: () => void;

  bellOpen: boolean;
  setBellOpen: (open: boolean) => void;
  qrOpen: boolean;
  setQrOpen: (open: boolean) => void;

  // Mutations (sync immediately across all views & verified against storage)
  updateEquipmentStatus: (eqId: string, status: EquipmentStatus) => ActionResult;
  returnEquipmentToService: (
    eqId: string,
    reason: string,
    options?: { linked_insp_id?: string; linked_ca_id?: string }
  ) => ActionResult;
  reassignSchedule: (schedId: string, userId: string) => ActionResult;
  rescheduleTask: (schedId: string, newDateIso: string) => ActionResult;
  setSchedulePolicy: (schedId: string, policy: SchedulingPolicy) => ActionResult;
  signAndArchiveInspection: (payload: {
    sched_id?: string;
    eq_id: string;
    template_id: string;
    title: string;
    performed_by: string;
    inspection_kind?: InspectionKind;
    results: InspectionChecklistAnswer[];
    notes: string;
    signature_data_url: string;
    idempotency_key?: string;
  }) => { ok: true; record: InspectionRecord; correctiveAction?: CorrectiveAction } | { ok: false; error: string };
  closeCorrectiveAction: (caId: string, resolutionNotes: string) => ActionResult;
  addVendorComplianceDoc: (
    vendorId: string,
    doc: Pick<VendorComplianceDoc, 'year' | 'title' | 'expiry_date' | 'file_label'>
  ) => ActionResult;
  verifyVendorComplianceDoc: (vendorId: string, docId: string) => ActionResult;
  setVendorAlertDays: (days: number) => ActionResult;
  resetDemoData: () => void;

  // Helpers
  getEquipmentById: (id: string) => Equipment | undefined;
  getUserById: (id: string) => User | undefined;
  getVendorById: (id: string) => Vendor | undefined;
  getDepartmentById: (id: string) => DepartmentContact | undefined;
  getTemplateById: (id: string) => InspectionTemplate | undefined;
}

const MechanixContext = createContext<MechanixContextValue | null>(null);

function createDefaultDomainState(): DomainPersistedState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    equipment: SEED_EQUIPMENT,
    schedules: SEED_SCHEDULES,
    records: SEED_RECORDS,
    vendors: SEED_VENDORS,
    correctiveActions: [],
    rtsHistory: [],
    vendorAlertDays: DEFAULT_VENDOR_EXPIRY_ALERT_DAYS,
  };
}

const VALID_VIEWS: ReadonlySet<AppView> = new Set<AppView>([
  'home',
  'schedule',
  'equipment',
  'inspections',
  'faults',
  'vendors',
  'departments',
  'knowledge',
]);

function parseHashRoute(hash: string, validEqIds: Set<string>): { view?: AppView; eqId?: string } {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return {};
  if (cleaned.startsWith('eq/')) {
    const eqId = decodeURIComponent(cleaned.slice(3));
    if (validEqIds.has(eqId)) return { eqId };
  }
  if (cleaned.startsWith('view/')) {
    const view = cleaned.slice(5) as AppView;
    if (VALID_VIEWS.has(view)) return { view };
  }
  if (VALID_VIEWS.has(cleaned as AppView)) {
    return { view: cleaned as AppView };
  }
  return {};
}

export const MechanixProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authProviderRef = useRef(new LocalDemoAuthProvider(SEED_USERS));
  const [initialLoad] = useState(() => loadDomainState(createDefaultDomainState));
  const [domain, setDomain] = useState<DomainPersistedState>(() => initialLoad.state);
  const domainRef = useRef<DomainPersistedState>(domain);

  const [uiPrefs, setUiPrefs] = useState<UiPrefsState>(() => loadUiPrefs('u-shimon'));
  const [storageNotice, setStorageNotice] = useState<string | null>(() =>
    initialLoad.recoveredFromCorruption
      ? 'זוהו נתונים מקומיים פגומים או חלקיים בדפדפן. נשמר עותק גיבוי מבודד ונטענו נתוני הבסיס ללא דריסה אוטומטית.'
      : null
  );

  const [initialRoute] = useState(() =>
    parseHashRoute(
      typeof window !== 'undefined' ? window.location.hash : '',
      new Set(initialLoad.state.equipment.map((e) => e.eq_id))
    )
  );

  const [todayIso, setTodayIso] = useState<string>(() => getTodayIsoJerusalem());
  const [activeView, setActiveViewState] = useState<AppView>(() => initialRoute.view ?? 'home');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [selectedEqId, setSelectedEqId] = useState<string | null>(() => initialRoute.eqId ?? null);
  const [activeInspection, setActiveInspection] = useState<ActiveInspectionSession | null>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const updateHashSilently = (nextHash: string) => {
    try {
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash || '#view/home');
      }
    } catch {
      // ignore in restricted environments
    }
  };

  const setActiveView = (v: AppView) => {
    setActiveViewState(v);
    updateHashSilently(`#view/${v}`);
  };

  const openEquipment = (eqId: string) => {
    setSelectedEqId(eqId);
    updateHashSilently(`#eq/${encodeURIComponent(eqId)}`);
  };

  const closeEquipment = () => {
    setSelectedEqId(null);
    updateHashSilently(`#view/${activeView}`);
  };

  // Listen to browser hashchange for Deep Linking (#eq/AC-11, #view/schedule)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(
        window.location.hash,
        new Set(domainRef.current.equipment.map((e) => e.eq_id))
      );
      if (parsed.eqId) {
        setSelectedEqId(parsed.eqId);
      } else if (parsed.view) {
        setSelectedEqId(null);
        setActiveViewState(parsed.view);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const lastSubmissionKeyRef = useRef<{ key: string; ts: number } | null>(null);

  // Keep ref in sync with state for synchronous verified commits
  useEffect(() => {
    domainRef.current = domain;
  }, [domain]);

  // Apply theme attribute & persist UI prefs separately from domain data (prevents cross-tab domain overwrite)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', uiPrefs.theme);
    saveUiPrefs(uiPrefs);
  }, [uiPrefs]);

  // Cross-tab synchronization via storage events
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === DOMAIN_STORAGE_KEY && e.newValue) {
        try {
          const parsed: unknown = JSON.parse(e.newValue);
          if (validateDomainState(parsed)) {
            const hydrated = hydrateDomainState(parsed);
            domainRef.current = hydrated;
            setDomain(hydrated);
          }
        } catch {
          // ignore malformed remote event
        }
      } else if (e.key === UI_PREFS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<UiPrefsState>;
          setUiPrefs((prev) => ({
            currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : '',
            theme: parsed.theme === 'dark' ? 'dark' : parsed.theme === 'light' ? 'light' : prev.theme,
          }));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Live Jerusalem clock: updates automatically at midnight and on tab focus/visibility change
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const syncClock = () => {
      const nextToday = getTodayIsoJerusalem();
      setTodayIso((prev) => (prev === nextToday ? prev : nextToday));
    };
    const scheduleMidnight = () => {
      timerId = setTimeout(() => {
        syncClock();
        scheduleMidnight();
      }, msUntilNextMidnightJerusalem());
    };
    scheduleMidnight();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  /**
   * Synchronous verified persistence commit:
   * Computes next state, persists to localStorage FIRST, and only updates React state if save succeeds.
   */
  const commitDomainUpdate = (
    updater: (prev: DomainPersistedState) => DomainPersistedState
  ): ActionResult => {
    const nextState = updater(domainRef.current);
    const saveRes = saveDomainState(nextState);
    if (!saveRes.ok) {
      setStorageNotice(saveRes.error || 'שגיאה בשמירת הנתונים בדפדפן.');
      return { ok: false, error: saveRes.error };
    }
    domainRef.current = nextState;
    setDomain(nextState);
    return { ok: true };
  };

  const currentUser = useMemo<User>(
    () => SEED_USERS.find((u) => u.user_id === uiPrefs.currentUserId) ?? {
      user_id: '', role: 'viewer', name: 'משתמש לא מזוהה', initial: '?', title: 'צפייה בלבד', phone: '',
    },
    [uiPrefs.currentUserId]
  );

  // Derived Notification Bell Logic
  const alerts = useMemo<DerivedAlert[]>(() => {
    const out: DerivedAlert[] = [];

    for (const sch of domain.schedules) {
      const delta = diffDaysIso(todayIso, sch.next_due_date);
      if (delta < 0) {
        out.push({
          alert_id: `al-ov-${sch.sched_id}`,
          sched_id: sch.sched_id,
          eq_id: sch.eq_id,
          severity: 'overdue_locked',
          days_delta: delta,
          title: sch.title,
          due_date: sch.next_due_date,
          assigned_to: sch.assigned_to,
          type: sch.type,
        });
      } else if (delta <= 14) {
        out.push({
          alert_id: `al-up-${sch.sched_id}`,
          sched_id: sch.sched_id,
          eq_id: sch.eq_id,
          severity: 'upcoming',
          days_delta: delta,
          title: sch.title,
          due_date: sch.next_due_date,
          assigned_to: sch.assigned_to,
          type: sch.type,
        });
      }
    }

    for (const ca of domain.correctiveActions) {
      if (ca.status === 'closed') continue;
      out.push({
        alert_id: `al-ca-${ca.ca_id}`,
        ca_id: ca.ca_id,
        sched_id: ca.sched_id,
        eq_id: ca.eq_id,
        severity: 'open_defect',
        days_delta: diffDaysIso(todayIso, ca.created_at),
        title: ca.title,
        due_date: ca.created_at,
        assigned_to: ca.assigned_to,
      });
    }

    for (const v of domain.vendors) {
      const latestDoc = v.docs[0];
      if (!latestDoc || !isValidIsoDate(latestDoc.expiry_date)) continue;
      const state = getVendorDocExpiryState(latestDoc, todayIso, domain.vendorAlertDays);
      if (state === 'expired' || state === 'expiring_soon') {
        out.push({
          alert_id: `al-vd-${v.vendor_id}-${latestDoc.doc_id}`,
          vendor_id: v.vendor_id,
          doc_id: latestDoc.doc_id,
          severity: state === 'expired' ? 'vendor_expired' : 'vendor_expiring',
          days_delta: diffDaysIso(todayIso, latestDoc.expiry_date),
          title: `${v.name} — ${latestDoc.title}`,
          due_date: latestDoc.expiry_date,
        });
      }
    }

    return out.sort((a, b) => a.days_delta - b.days_delta);
  }, [domain.schedules, domain.correctiveActions, domain.vendors, domain.vendorAlertDays, todayIso]);

  const overdueAlerts = useMemo(() => alerts.filter((a) => a.severity === 'overdue_locked'), [alerts]);
  const openDefectAlerts = useMemo(() => alerts.filter((a) => a.severity === 'open_defect'), [alerts]);
  const upcomingAlerts = useMemo(() => alerts.filter((a) => a.severity === 'upcoming'), [alerts]);
  const vendorAlerts = useMemo(
    () => alerts.filter((a) => a.severity === 'vendor_expired' || a.severity === 'vendor_expiring'),
    [alerts]
  );

  const toggleTheme = () =>
    setUiPrefs((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));

  const setCurrentUserId = (userId: string) => {
    authProviderRef.current.switchDemoUser(userId);
    setUiPrefs((prev) => ({ ...prev, currentUserId: userId }));
  };

  // Recheck persisted identity when a pending file read finishes after a user switch.
  const mayManageBackups = () =>
    canManageSystemData(currentUser.role) &&
    loadUiPrefs('').currentUserId === currentUser.user_id && !activeInspection;

  const exportBackup = (previous = false) => {
    if (!mayManageBackups()) return null;
    if (!previous) return exportBackupJson(domainRef.current);
    try {
      return localStorage.getItem(DOMAIN_STORAGE_KEY + '_before_replace');
    } catch {
      return null;
    }
  };

  const snapshotBeforeReplace = (): ActionResult => {
    try {
      localStorage.setItem(DOMAIN_STORAGE_KEY + '_before_replace', exportBackupJson(domainRef.current));
      return { ok: true };
    } catch {
      return { ok: false, error: 'שמירת עותק לשחזור נכשלה. הנתונים לא הוחלפו.' };
    }
  };

  const importBackup = (rawJson: string): ActionResult => {
    if (!mayManageBackups()) return { ok: false, error: 'אין הרשאה לשחזור כעת.' };
    const parsed = parseBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const snapshot = snapshotBeforeReplace();
    if (!snapshot.ok) return snapshot;
    const commitRes = commitDomainUpdate(() => parsed.state);
    if (!commitRes.ok) return commitRes;
    authProviderRef.current.appendAuditEntry({
      timestamp: getNowIsoTimestamp(),
      actor_id: currentUser.user_id,
      actor_role: currentUser.role,
      action: 'import_backup',
      entity_id: 'ssot_state',
      details: `Imported backup (${parsed.state.records.length} records)`,
    });
    setStorageNotice(null);
    return { ok: true };
  };

  const updateEquipmentStatus = (eqId: string, status: EquipmentStatus): ActionResult => {
    const eq = domainRef.current.equipment.find((e) => e.eq_id === eqId);
    if (!eq) return { ok: false, error: 'ציוד לא נמצא.' };
    if (eq.status === status) return { ok: true };

    if (status === 'active' && (eq.status === 'down' || eq.status === 'maintenance')) {
      return {
        ok: false,
        error:
          eq.status === 'down'
            ? 'ציוד מושבת (DOWN) דורש אישור החזרה לשירות מפורש מגורם מוסמך.'
            : 'ציוד בטיפול (MAINTENANCE) דורש פעולת החזרה לכשירות מפורשת מגורם מורשה.',
      };
    }

    if (!canSetEquipmentDownOrMaintenance(currentUser.role)) {
      return { ok: false, error: 'אין הרשאה לעדכן סטטוס ציוד.' };
    }

    const res = commitDomainUpdate((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) => (e.eq_id === eqId ? { ...e, status } : e)),
    }));
    if (res.ok) {
      authProviderRef.current.appendAuditEntry({
        timestamp: getNowIsoTimestamp(),
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        action: 'update_equipment_status',
        entity_id: eqId,
        details: `${eq.status} -> ${status}`,
      });
    }
    return res;
  };

  const returnEquipmentToService = (
    eqId: string,
    reason: string,
    options?: { linked_insp_id?: string; linked_ca_id?: string }
  ): ActionResult => {
    const eq = domainRef.current.equipment.find((e) => e.eq_id === eqId);
    if (!eq) return { ok: false, error: 'ציוד לא נמצא.' };
    if (eq.status === 'active') return { ok: true };

    if (eq.status === 'down' && !canApproveReturnFromDown(currentUser.role)) {
      return { ok: false, error: 'החזרת ציוד מושבת (DOWN) לכשירות דורשת אישור מפורש של גורם מוסמך (מנהל).' };
    }
    if (eq.status === 'maintenance' && !canReturnFromMaintenance(currentUser.role)) {
      return { ok: false, error: 'אין הרשאה להחזיר ציוד בטיפול לכשירות.' };
    }
    if (!reason.trim()) {
      return { ok: false, error: 'חובה להזין נימוק / תיעוד לפעולת ההחזרה לשירות.' };
    }

    const rtsRecord: ReturnToServiceRecord = {
      rts_id: `rts-${Date.now()}`,
      eq_id: eqId,
      previous_status: eq.status,
      new_status: 'active',
      approved_by: currentUser.user_id,
      approved_at: getNowIsoTimestamp(),
      reason: reason.trim(),
      linked_insp_id: options?.linked_insp_id,
      linked_ca_id: options?.linked_ca_id,
    };

    const res = commitDomainUpdate((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) => (e.eq_id === eqId ? { ...e, status: 'active' } : e)),
      rtsHistory: [rtsRecord, ...prev.rtsHistory],
    }));
    if (res.ok) {
      authProviderRef.current.appendAuditEntry({
        timestamp: rtsRecord.approved_at,
        actor_id: currentUser.user_id,
        actor_role: currentUser.role,
        action: 'return_to_service',
        entity_id: eqId,
        details: `${eq.status} -> active (${rtsRecord.reason})`,
      });
    }
    return res;
  };

  const reassignSchedule = (schedId: string, userId: string): ActionResult => {
    if (!canAssignSchedule(currentUser.role)) {
      return { ok: false, error: 'רק מנהל תחום או מנהל מערכת רשאי לשבץ מחדש משימות.' };
    }
    return commitDomainUpdate((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.sched_id === schedId ? { ...s, assigned_to: userId } : s)),
    }));
  };

  const rescheduleTask = (schedId: string, newDateIso: string): ActionResult => {
    if (!canRescheduleTask(currentUser.role)) {
      return { ok: false, error: 'רק מנהל תחום או מנהל מערכת רשאי לשנות מועד טיפול.' };
    }
    if (!isValidIsoDate(newDateIso)) {
      return { ok: false, error: 'תאריך יעד אינו תקין.' };
    }
    const cur = domainRef.current.schedules.find((s) => s.sched_id === schedId);
    if (!cur) return { ok: false, error: 'משימה לא נמצאה.' };
    if (cur.next_due_date < todayIso) {
      return {
        ok: false,
        error:
          'לא ניתן לדחות מועד של ביקורת הנמצאת בחריגה נעולה. יש לבצע את הביקורת, לחתום דיגיטלית ולתייק בארכיון לשחרור הנעילה.',
      };
    }
    if (newDateIso < todayIso) {
      return { ok: false, error: 'לא ניתן להזיז משימה לתאריך שכבר חלף.' };
    }
    return commitDomainUpdate((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.sched_id === schedId ? { ...s, next_due_date: newDateIso } : s
      ),
    }));
  };

  const setSchedulePolicy = (schedId: string, policy: SchedulingPolicy): ActionResult => {
    if (!canRescheduleTask(currentUser.role)) {
      return { ok: false, error: 'אין הרשאה לשנות מדיניות תזמון.' };
    }
    return commitDomainUpdate((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.sched_id === schedId ? { ...s, scheduling_policy: policy } : s
      ),
    }));
  };

  const signAndArchiveInspection: MechanixContextValue['signAndArchiveInspection'] = (payload) => {
    if (!canPerformInspection(currentUser.role)) {
      return { ok: false, error: 'אין הרשאה לבצע ולחתום על ביקורת.' };
    }

    // Idempotency guard against rapid double-click duplicate submissions
    const subKey =
      payload.idempotency_key ||
      `${payload.eq_id}::${payload.template_id}::${payload.sched_id ?? 'ad_hoc'}::${payload.notes}::${payload.results.map((r) => r.status).join(',')}`;
    const nowMs = Date.now();
    if (
      lastSubmissionKeyRef.current &&
      lastSubmissionKeyRef.current.key === subKey &&
      nowMs - lastSubmissionKeyRef.current.ts < 2000
    ) {
      return { ok: false, error: 'הביקורת כבר נשלחה לתיוק.' };
    }

    const tpl = SEED_TEMPLATES.find((t) => t.template_id === payload.template_id);
    const validation = validateInspectionSubmission(
      payload.results,
      tpl,
      Boolean(payload.signature_data_url)
    );
    if (!validation.valid) {
      return { ok: false, error: validation.error || 'טופס הביקורת אינו תקין.' };
    }

    const effectivePerformer = canSelectOtherPerformer(currentUser.role)
      ? payload.performed_by
      : currentUser.user_id;

    const result = deriveInspectionResult(payload.results);
    const nowIso = getNowIsoTimestamp();
    const inspId = `insp-${nowMs}`;
    const seq = domainRef.current.records.length + 101;
    const inspectionKind: InspectionKind =
      payload.inspection_kind ?? (payload.sched_id ? 'scheduled' : 'ad_hoc');

    let newCorrectiveAction: CorrectiveAction | undefined;
    if (result === 'passed_with_issues') {
      const defectItems = payload.results
        .filter((r) => r.status === 'issue')
        .map((r) => (r.note ? `${r.item} (${r.note})` : r.item));
      const eq = domainRef.current.equipment.find((e) => e.eq_id === payload.eq_id);
      newCorrectiveAction = {
        ca_id: `ca-${nowMs}`,
        eq_id: payload.eq_id,
        insp_id: inspId,
        sched_id: payload.sched_id,
        title: `טיפול מתקן בעקבות ליקויים — ${eq?.name || payload.eq_id}`,
        defect_items: defectItems,
        notes: payload.notes,
        status: 'open',
        created_at: todayIso,
        created_by: effectivePerformer,
        assigned_to: effectivePerformer,
      };
    }

    const newRecord: InspectionRecord = {
      insp_id: inspId,
      sched_id: payload.sched_id,
      eq_id: payload.eq_id,
      template_id: payload.template_id,
      title: payload.title,
      performed_by: effectivePerformer,
      performed_at: todayIso,
      performed_at_iso: nowIso,
      inspection_kind: inspectionKind,
      results: payload.results,
      notes: payload.notes,
      signature_data_url: payload.signature_data_url,
      status: 'signed_archived',
      result,
      corrective_action_id: newCorrectiveAction?.ca_id,
      archive_ref: `ARC-${todayIso.slice(0, 4)}-${seq}`,
    };

    // Verified synchronous commit: if localStorage quota fails, modal stays open and returns error!
    const commitRes = commitDomainUpdate((prev) => {
      const updatedSchedules = payload.sched_id
        ? prev.schedules.map((s) =>
            s.sched_id === payload.sched_id
              ? { ...s, next_due_date: calculateNextDueDate(s, todayIso) }
              : s
          )
        : prev.schedules;

      const updatedEquipment = prev.equipment.map((eq) => {
        if (eq.eq_id !== payload.eq_id) return eq;
        return {
          ...eq,
          status: getEquipmentStatusAfterInspection(eq.status, result),
        };
      });

      return {
        ...prev,
        records: [newRecord, ...prev.records],
        schedules: updatedSchedules,
        equipment: updatedEquipment,
        correctiveActions: newCorrectiveAction
          ? [newCorrectiveAction, ...prev.correctiveActions]
          : prev.correctiveActions,
      };
    });

    if (!commitRes.ok) {
      return { ok: false, error: commitRes.error || 'שגיאה בשמירת הביקורת באחסון המקומי.' };
    }

    lastSubmissionKeyRef.current = { key: subKey, ts: nowMs };
    setActiveInspection(null);
    return { ok: true, record: newRecord, correctiveAction: newCorrectiveAction };
  };

  const closeCorrectiveAction = (caId: string, resolutionNotes: string): ActionResult => {
    if (!canCloseCorrectiveAction(currentUser.role)) {
      return { ok: false, error: 'סגירת משימת טיפול מתקן דורשת אישור מנהל.' };
    }
    if (!resolutionNotes.trim()) {
      return { ok: false, error: 'חובה להזין תיעוד טיפול לפני אישור סגירת הליקוי.' };
    }
    const existing = domainRef.current.correctiveActions.find((c) => c.ca_id === caId);
    if (!existing) return { ok: false, error: 'משימת טיפול מתקן לא נמצאה.' };

    return commitDomainUpdate((prev) => ({
      ...prev,
      correctiveActions: prev.correctiveActions.map((c) =>
        c.ca_id === caId
          ? {
              ...c,
              status: 'closed',
              resolution_notes: resolutionNotes.trim(),
              closed_at: getNowIsoTimestamp(),
              closed_by: currentUser.user_id,
            }
          : c
      ),
    }));
  };

  const addVendorComplianceDoc: MechanixContextValue['addVendorComplianceDoc'] = (vendorId, doc) => {
    if (!canAddVendorDoc(currentUser.role)) {
      return { ok: false, error: 'רק מנהל תחום או מנהל מערכת רשאי להוסיף אישור ספק.' };
    }
    const validation = validateNewVendorDoc({
      year: doc.year,
      title: doc.title,
      expiry_date: doc.expiry_date,
    });
    if (!validation.valid) {
      return { ok: false, error: validation.error };
    }

    const fullDoc: VendorComplianceDoc = {
      doc_id: `doc-${Date.now()}`,
      year: doc.year,
      title: doc.title.trim(),
      expiry_date: doc.expiry_date,
      file_label: doc.file_label,
      verified: false,
      verification_status: 'unverified',
    };

    return commitDomainUpdate((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) =>
        v.vendor_id === vendorId ? { ...v, docs: [fullDoc, ...v.docs] } : v
      ),
    }));
  };

  const verifyVendorComplianceDoc = (vendorId: string, docId: string): ActionResult => {
    if (!canVerifyVendorDoc(currentUser.role)) {
      return { ok: false, error: 'רק מנהל תחום או מנהל מערכת רשאי לאמת אישור ספק.' };
    }
    return commitDomainUpdate((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) =>
        v.vendor_id === vendorId
          ? {
              ...v,
              docs: v.docs.map((d) =>
                d.doc_id === docId
                  ? {
                      ...d,
                      verified: true,
                      verification_status: 'verified',
                      verified_by: currentUser.user_id,
                      verified_at: getNowIsoTimestamp(),
                    }
                  : d
              ),
            }
          : v
      ),
    }));
  };

  const setVendorAlertDays = (days: number): ActionResult => {
    if (!canVerifyVendorDoc(currentUser.role)) {
      return { ok: false, error: 'אין הרשאה לעדכן הגדרות התראת פקיעה.' };
    }
    if (!Number.isInteger(days) || days < 1 || days > 365) {
      return { ok: false, error: 'טווח ימי ההתראה חייב להיות בין 1 ל-365.' };
    }
    return commitDomainUpdate((prev) => ({ ...prev, vendorAlertDays: days }));
  };

  const resetDemoData = () => {
    if (!mayManageBackups()) return;
    if (!window.confirm('האם לאפס את כל הנתונים המקומיים לברירת המחדל? פעולה זו תמחק שינויים וביקורות שנוספו מקומית.')) {
      return;
    }
    const snapshot = snapshotBeforeReplace();
    if (!snapshot.ok) {
      setStorageNotice(snapshot.error ?? 'האיפוס בוטל');
      return;
    }
    if (!commitDomainUpdate(() => createDefaultDomainState()).ok) return;
    setStorageNotice(null);
  };

  const value: MechanixContextValue = {
    todayIso,
    theme: uiPrefs.theme,
    toggleTheme,
    mobilePreview,
    toggleMobilePreview: () => setMobilePreview((v) => !v),
    storageNotice,
    dismissStorageNotice: () => setStorageNotice(null),
    exportBackup,
    importBackup,
    activeView,
    setActiveView,
    currentUser,
    setCurrentUserId,
    users: SEED_USERS,
    equipment: domain.equipment,
    schedules: domain.schedules,
    records: domain.records,
    correctiveActions: domain.correctiveActions,
    rtsHistory: domain.rtsHistory,
    vendorAlertDays: domain.vendorAlertDays,
    templates: SEED_TEMPLATES,
    faults: SEED_FAULTS,
    vendors: domain.vendors,
    departments: SEED_DEPARTMENTS,
    systemModels: SEED_SYSTEM_MODELS,
    alerts,
    overdueAlerts,
    openDefectAlerts,
    upcomingAlerts,
    vendorAlerts,
    selectedEqId,
    openEquipment,
    closeEquipment,
    activeInspection,
    startInspection: (session) => {
      setBellOpen(false);
      setActiveInspection(session);
    },
    closeInspection: () => setActiveInspection(null),
    bellOpen,
    setBellOpen,
    qrOpen,
    setQrOpen,
    updateEquipmentStatus,
    returnEquipmentToService,
    reassignSchedule,
    rescheduleTask,
    setSchedulePolicy,
    signAndArchiveInspection,
    closeCorrectiveAction,
    addVendorComplianceDoc,
    verifyVendorComplianceDoc,
    setVendorAlertDays,
    resetDemoData,
    getEquipmentById: (id) => domain.equipment.find((e) => e.eq_id === id),
    getUserById: (id) => SEED_USERS.find((u) => u.user_id === id),
    getVendorById: (id) => domain.vendors.find((v) => v.vendor_id === id),
    getDepartmentById: (id) => SEED_DEPARTMENTS.find((d) => d.dept_id === id),
    getTemplateById: (id) => SEED_TEMPLATES.find((t) => t.template_id === id),
  };

  return <MechanixContext.Provider value={value}>{children}</MechanixContext.Provider>;
};

export function useMechanix() {
  const ctx = useContext(MechanixContext);
  if (!ctx) throw new Error('useMechanix must be used inside MechanixProvider');
  return ctx;
}
