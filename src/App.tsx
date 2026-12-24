import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CircleUserRound,
  History,
  Building2,
  Calendar,
  ClipboardCheck,
  Cpu,
  Download,
  Home,
  Menu,
  Monitor,
  Moon,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { EquipmentCardDrawer } from './components/EquipmentCardDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InspectionModal } from './components/InspectionModal';
import { NotificationBellDrawer } from './components/NotificationBellDrawer';
import { QrScannerModal } from './components/QrScannerModal';
import { canManageSystemData, getRoleLabelHe } from './domain/permissions';
import { MechanixProvider, useMechanix } from './store/MechanixContext';
import type { AppView } from './types/domain';
import { DepartmentsView } from './views/DepartmentsView';
import { EquipmentView } from './views/EquipmentView';
import { FaultsView } from './views/FaultsView';
import { HomeView } from './views/HomeView';
import { InspectionsView } from './views/InspectionsView';
import { KnowledgeHubView } from './views/KnowledgeHubView';
import { ScheduleView } from './views/ScheduleView';
import { VendorsView } from './views/VendorsView';

const NAV_ITEMS: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'מרכז שליטה', icon: <Home size={16} /> },
  { id: 'schedule', label: 'לוח טיפולים', icon: <Calendar size={16} /> },
  { id: 'equipment', label: 'ציוד ומערכות', icon: <Cpu size={16} /> },
  { id: 'inspections', label: 'ביקורות וארכיון', icon: <ClipboardCheck size={16} /> },
  { id: 'faults', label: 'ספר תקלות', icon: <Wrench size={16} /> },
  { id: 'vendors', label: 'ספקים ורגולציה', icon: <ShieldCheck size={16} /> },
  { id: 'departments', label: 'אלפון מחלקות', icon: <Building2 size={16} /> },
  { id: 'knowledge', label: 'מרכז ידע', icon: <BookOpen size={16} /> },
];

const SHORT_LABELS: Record<AppView, string> = {
  home: 'בית', schedule: 'יומן', equipment: 'ציוד', inspections: 'ביקורות',
  faults: 'תקלות', vendors: 'ספקים', departments: 'מחלקות', knowledge: 'ידע',
};

const MOBILE_NAV_ITEMS: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'היום', icon: <Home size={19} /> },
  { id: 'schedule', label: 'יומן', icon: <Calendar size={19} /> },
  { id: 'equipment', label: 'ציוד', icon: <Cpu size={19} /> },
  { id: 'faults', label: 'תקלות', icon: <Wrench size={19} /> },
];

const MOBILE_MORE_ITEMS: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'inspections', label: 'ביקורות וארכיון', icon: <ClipboardCheck size={18} /> },
  { id: 'vendors', label: 'ספקים ורגולציה', icon: <ShieldCheck size={18} /> },
  { id: 'departments', label: 'אלפון מחלקות', icon: <Building2 size={18} /> },
  { id: 'knowledge', label: 'מרכז ידע', icon: <BookOpen size={18} /> },
];

const MechanixShell: React.FC = () => {
  const {
    activeView,
    setActiveView,
    theme,
    toggleTheme,
    mobilePreview,
    toggleMobilePreview,
    storageNotice,
    dismissStorageNotice,
    exportBackup,
    importBackup,
    todayIso,
    currentUser,
    users,
    setCurrentUserId,
    alerts,
    overdueAlerts,
    openDefectAlerts,
    activeInspection,
    setBellOpen,
    setQrOpen,
    resetDemoData,
  } = useMechanix();

  const profileRef = useRef<HTMLDetailsElement>(null);
  const closeProfile = () => {
    const profile = profileRef.current;
    if (!profile?.open) return;
    profile.open = false;
    profile.querySelector('summary')?.focus();
  };

  useEffect(() => {
    const dismiss = (event: Event) => {
      const profile = profileRef.current;
      if (profile?.open && !profile.contains(event.target as Node)) profile.open = false;
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileMoreRef = useRef<HTMLDivElement | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const isMoreViewActive = MOBILE_MORE_ITEMS.some((i) => i.id === activeView);

  useEffect(() => {
    if (!mobileMoreOpen) return;
    mobileMoreRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMoreOpen]);

  const handleExportBackup = (previous = false) => {
    const json = exportBackup(previous);
    if (!json) {
      setBackupFeedback('אין עותק זמין לייצוא.');
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mechanix-${previous ? 'previous' : 'backup'}-${todayIso}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupFeedback('קובץ גיבוי JSON יוצא בהצלחה.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => setBackupFeedback('קריאת קובץ הגיבוי נכשלה.');
    reader.onload = () => {
      if (!window.confirm('להחליף את הנתונים המקומיים בנתוני הגיבוי? עותק קודם יישמר בדפדפן עד להחלפה הבאה.')) return;
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importBackup(text);
      setBackupFeedback(res.ok ? 'הנתונים שוחזרו בהצלחה מקובץ הגיבוי.' : res.error || 'שגיאה בשחזור הגיבוי.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <HomeView />;
      case 'schedule':
        return <ScheduleView />;
      case 'equipment':
        return <EquipmentView />;
      case 'inspections':
        return <InspectionsView />;
      case 'faults':
        return <FaultsView />;
      case 'vendors':
        return <VendorsView />;
      case 'departments':
        return <DepartmentsView />;
      case 'knowledge':
        return <KnowledgeHubView />;
    }
  };

  return (
    <div className={`app-shell ${mobilePreview ? 'mobile-frame' : ''}`}>
      {/* Sticky Header */}
      <header className="app-header no-print">
        <div className="app-header-inner">
          {/* Brand */}
          <button
            type="button"
            className="brand-mark"
            onClick={() => setActiveView('home')}
            aria-label="MECHANIX — חזרה למרכז שליטה"
          >
            MECHANIX
            <span className="brand-subtitle">פורטל תחזוקה</span>
          </button>

          {/* Desktop Navigation */}
          <nav className="nav-desktop" aria-label="ניווט ראשי">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={item.label}
                className={`nav-tab ${activeView === item.id ? 'active' : ''}`}
                aria-current={activeView === item.id ? 'page' : undefined}
                onClick={() => setActiveView(item.id)}
              >
                {item.icon}
                <span className="nav-full">{item.label}</span>
                <span className="nav-short">{SHORT_LABELS[item.id]}</span>
              </button>
            ))}
          </nav>

          {/* Actions: Role Switcher, Backup, Mobile/Desktop Preview, Bell, Theme */}
          <div className="header-actions">
            <button
              type="button"
              className="btn-tactile preview-toggle"
              onClick={toggleMobilePreview}
              title={mobilePreview ? 'עבור לתצוגת קוקפיט דסקטופ' : 'תצוגה מקדימה של מצב מובייל שטח'}
              aria-label={mobilePreview ? 'עבור לתצוגת דסקטופ' : 'תצוגה מקדימה של מצב מובייל'}
            >
              {mobilePreview ? <Monitor size={16} color="var(--led-start)" /> : <Smartphone size={16} />}
            </button>

            <button
              type="button"
              className="btn-tactile"
              style={{ position: 'relative' }}
              onClick={() => setBellOpen(true)}
              title="פעמון התראות וסגירת מעגל"
              aria-label={`פעמון התראות (${alerts.length})`}
            >
              <Bell size={17} color={overdueAlerts.length > 0 || openDefectAlerts.length > 0 ? 'var(--status-err)' : 'var(--led-start)'} />
              {alerts.length > 0 && (
                <span
                  className="mono"
                  style={{
                    position: 'absolute',
                    top: -6,
                    left: -6,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 999,
                    background: overdueAlerts.length > 0 || openDefectAlerts.length > 0 ? 'var(--alert-solid)' : 'var(--led-cta-start)',
                    color: 'var(--on-cta)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 4px',
                  }}
                >
                  {alerts.length}
                </span>
              )}
            </button>

            <button
              type="button"
              className="btn-tactile"
              onClick={toggleTheme}
              title={theme === 'light' ? 'עבור למצב כהה' : 'עבור למצב בהיר'}
              aria-label={theme === 'light' ? 'עבור למצב כהה' : 'עבור למצב בהיר'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} color="var(--led-text)" />}
            </button>

            <details
              ref={profileRef}
              className="profile desktop-only"
              onKeyDown={(event) => {
                if (event.key === 'Escape') closeProfile();
              }}
            >
              <summary className="btn-tactile" aria-label="פרופיל וניהול" title={currentUser.name}>
                <CircleUserRound size={19} />
              </summary>
              <div className="profile-panel">
                <strong>משתמש פעיל</strong>
                <select
                  className="input-recessed"
                  value={currentUser.user_id}
                  onChange={(e) => setCurrentUserId(e.target.value)}
                  title="החלף משתמש פעיל (מנהל מערכת / מנהל תחום / טכנאי)"
                  aria-label="החלף משתמש פעיל"
                >
                  {!currentUser.user_id && <option value="" disabled>בחר משתמש</option>}
                  {users.map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.name} ({getRoleLabelHe(u.role)})
                    </option>
                  ))}
                </select>
                {canManageSystemData(currentUser.role) && !activeInspection && (
                  <>
                    <span className="header-divider" aria-hidden="true" />
                    <button type="button" aria-label="ייצא גיבוי JSON" onClick={() => { closeProfile(); handleExportBackup(); }}>
                      <Download size={16} /> ייצא גיבוי JSON
                    </button>
                    <button type="button" aria-label="שחזר מגיבוי JSON" onClick={() => { closeProfile(); fileInputRef.current?.click(); }}>
                      <Upload size={16} /> שחזר מגיבוי JSON
                    </button>
                    <button type="button" onClick={() => { closeProfile(); handleExportBackup(true); }}>
                      <History size={16} /> הורד עותק קודם
                    </button>
                    <input ref={fileInputRef} type="file" accept="application/json,.json" hidden onChange={handleImportFile} />
                    <button type="button" className="profile-reset" aria-label="אפס נתוני דמו מקומיים" onClick={() => { closeProfile(); resetDemoData(); }}>
                      <RotateCcw size={16} /> אפס נתוני דמו מקומיים
                    </button>
                  </>
                )}
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" data-view={activeView} className={`app-main ${activeInspection ? 'no-print' : ''}`}>
        {storageNotice && (
          <div
            className="card-sm no-print"
            role="alert"
            style={{
              padding: '10px 14px',
              marginBottom: 14,
              borderRight: '4px solid var(--status-warn)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
              <AlertTriangle size={16} color="var(--status-warn)" />
              <span>{storageNotice}</span>
            </div>
            <button className="btn-tactile" style={{ padding: '4px 8px' }} onClick={dismissStorageNotice} aria-label="סגור התראת אחסון">
              <X size={14} />
            </button>
          </div>
        )}

        {backupFeedback && (
          <div
            className="card-sm no-print"
            style={{
              padding: '8px 14px',
              marginBottom: 14,
              borderRight: '4px solid var(--led-start)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              fontSize: '0.82rem',
            }}
          >
            <span>{backupFeedback}</span>
            <button className="btn-tactile" style={{ padding: '4px 8px' }} onClick={() => setBackupFeedback(null)} aria-label="סגור הודעת גיבוי">
              <X size={14} />
            </button>
          </div>
        )}

        {renderView()}
      </main>

      {/* Mobile Field Bottom Navigation (all 8 views reachable via 'עוד') */}
      <nav className="mobile-bottom-nav no-print" aria-label="ניווט מובייל">
        {MOBILE_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${activeView === item.id ? 'active' : ''}`}
            aria-current={activeView === item.id ? 'page' : undefined}
            onClick={() => {
              setActiveView(item.id);
              setMobileMoreOpen(false);
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="mobile-nav-btn"
          aria-label="איתור מהיר לפי QR או ברקוד"
          onClick={() => {
            setMobileMoreOpen(false);
            setQrOpen(true);
          }}
        >
          <QrCode size={19} color="var(--led-start)" />
          <span>QR</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${mobileMoreOpen || isMoreViewActive ? 'active' : ''}`}
          aria-expanded={mobileMoreOpen}
          aria-controls="mobile-more-menu"
          onClick={() => setMobileMoreOpen((v) => !v)}
        >
          <Menu size={19} />
          <span>עוד</span>
        </button>
      </nav>

      {/* Mobile 'More' Bottom Sheet */}
      {mobileMoreOpen && (
        <div className="mobile-more-backdrop no-print" onClick={() => setMobileMoreOpen(false)}>
          <div
            ref={mobileMoreRef}
            id="mobile-more-menu"
            className="mobile-more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="מסכים נוספים והגדרות מובייל"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '0.95rem' }}>מסכים נוספים</strong>
              <button
                type="button"
                className="btn-tactile"
                style={{ padding: '6px 10px' }}
                onClick={() => setMobileMoreOpen(false)}
                aria-label="סגור תפריט מסכים נוספים"
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginBottom: 12 }}>
              {MOBILE_MORE_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-more-item ${activeView === item.id ? 'active' : ''}`}
                  aria-current={activeView === item.id ? 'page' : undefined}
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileMoreOpen(false);
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 10 }}>
              <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                משתמש פעיל (הרשאות):
              </label>
              <select
                className="input-recessed"
                value={currentUser.user_id}
                onChange={(e) => setCurrentUserId(e.target.value)}
                aria-label="החלף משתמש פעיל במובייל"
              >
                {!currentUser.user_id && <option value="" disabled>בחר משתמש</option>}
                {users.map((u) => (
                  <option key={u.user_id} value={u.user_id}>
                    {u.name} ({getRoleLabelHe(u.role)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Global Cross-Linked Overlays */}
      <EquipmentCardDrawer />
      <NotificationBellDrawer />
      <InspectionModal />
      <QrScannerModal />
    </div>
  );
};

export const App: React.FC = () => (
  <ErrorBoundary>
    <MechanixProvider>
      <MechanixShell />
    </MechanixProvider>
  </ErrorBoundary>
);

export default App;
