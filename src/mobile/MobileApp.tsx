import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { AppNav, type AppView } from './components/AppNav';
import { EquipmentView } from './components/EquipmentView';
import { HomeView } from './components/HomeView';
import { InspectionsView } from './components/InspectionsView';
import { TeamView } from './components/TeamView';
import { mountMobileApp } from './mobileController';

const ScheduleBoard = lazy(() => import('./ScheduleBoard'));
const AppSheetHost = lazy(() =>
  import('./components/AppSheetHost').then((m) => ({ default: m.AppSheetHost })),
);
const ScannerDialog = lazy(() =>
  import('./components/ScannerDialog').then((m) => ({ default: m.ScannerDialog })),
);
import type { HomeSnapshot, MobileControllerApi, SearchResultItem } from './types/homeBridge';
import type { SheetActionCallbacks, SheetPayload } from './types/sheetBridge';
import type { EquipmentSnapshot, InspectionsSnapshot, TeamSnapshot } from './types/viewsBridge';
import { cn } from '@/lib/utils';
import './mobile.css';
import './desktop.css';
import './home.css';

export default function Workspace() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MobileControllerApi | null>(null);
  const scannerOpenRef = useRef(false);
  const sheetOpenRef = useRef(false);

  const [controllerApi, setControllerApi] = useState<MobileControllerApi | null>(null);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [sheetPayload, setSheetPayload] = useState<SheetPayload | null>(null);
  const [homeSnapshot, setHomeSnapshot] = useState<HomeSnapshot | null>(null);
  const [inspectionsSnapshot, setInspectionsSnapshot] = useState<InspectionsSnapshot | null>(null);
  const [equipmentSnapshot, setEquipmentSnapshot] = useState<EquipmentSnapshot | null>(null);
  const [teamSnapshot, setTeamSnapshot] = useState<TeamSnapshot | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [isWideScreen, setIsWideScreen] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 769px)').matches : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 769px)');
    const sync = () => setIsWideScreen(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const scrollEl = rootRef.current?.querySelector('#app-scroll');
      if (scrollEl) scrollEl.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
    return () => cancelAnimationFrame(id);
  }, [activeView]);

  const handleScannerOpenChange = useCallback((open: boolean) => {
    if (scannerOpenRef.current === open) return;
    scannerOpenRef.current = open;
    setScannerOpen(open);
    if (!open) {
      controllerRef.current?.onScannerClosed();
    }
  }, []);

  const handleBarcodeDetected = useCallback((code: string) => {
    controllerRef.current?.openEquipmentCardByBarcode(code);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0 && controllerRef.current) {
      setSearchResults(controllerRef.current.search(query));
    } else {
      setSearchResults([]);
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
  }, []);

  const handleSelectSearchResult = useCallback((item: SearchResultItem) => {
    const api = controllerRef.current;
    if (!api) return;
    switch (item.kind) {
      case 'card':
        if (item.serial) api.openEquipmentCardByBarcode(item.serial);
        break;
      case 'form':
        if (item.formId) api.openInspectionForm(item.formId);
        break;
      case 'fault':
        if (item.faultId !== undefined) api.openFaultDetailSheet(item.faultId);
        break;
      case 'contact':
        if (item.contactIdx !== undefined) api.jumpToContact(item.contactIdx);
        break;
      case 'task':
        if (item.taskId) api.openTaskSheet(item.taskId);
        break;
      case 'equipment':
        if (item.domainId) api.openDomainSheet(item.domainId);
        break;
      case 'guide':
        api.openGuidesSheet();
        break;
    }
  }, []);

  const sheetActions = useMemo<SheetActionCallbacks>(
    () => ({
      close: () => controllerRef.current?.closeSheet(false),
      applySignature: (dataUrl) => controllerRef.current?.applyLargeSignature(dataUrl),
      notifyEmptySignature: () => controllerRef.current?.notifyEmptySignature(),
      openInspectionForm: (formId) => controllerRef.current?.openInspectionForm(formId),
      setTaskAssignee: (taskId, assignee) =>
        controllerRef.current?.setTaskAssignee(taskId, assignee),
      printSavedRecord: (index) => controllerRef.current?.printSavedRecord(index),
      openFaultList: () => controllerRef.current?.openFaultListSheet(),
      openFaultDetail: (faultId) => controllerRef.current?.openFaultDetailSheet(faultId),
      openEquipmentCard: (serial) => controllerRef.current?.openEquipmentCardByBarcode(serial),
      openRecords: (prefix) => controllerRef.current?.openRecordsSheet(prefix),
      searchContactByName: (name) => controllerRef.current?.searchContactByName(name),
      setActiveTechnician: (techId) => controllerRef.current?.setActiveTechnician(techId),
      toggleTheme: () => controllerRef.current?.toggleTheme(),
      enableAutoTheme: () => controllerRef.current?.enableAutoTheme(),
      mountPwaSettings: (container) => controllerRef.current?.mountPwaSettings(container),
      copySerial: (serial) => controllerRef.current?.copySerial(serial),
      notifyContactAction: (action, name, val) =>
        controllerRef.current?.notifyContactAction(action, name, val),
    }),
    [],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const cleanup = mountMobileApp(el, {
      onReady: (api) => {
        controllerRef.current = api;
        setControllerApi(api);
      },
      onViewChange: (view) => {
        setActiveView(view as AppView);
        const scrollEl = rootRef.current?.querySelector('#app-scroll');
        if (scrollEl) scrollEl.scrollTop = 0;
      },
      onHomeSnapshot: (snapshot) => {
        setHomeSnapshot(snapshot);
      },
      onInspectionsSnapshot: (snapshot) => {
        setInspectionsSnapshot(snapshot);
      },
      onEquipmentSnapshot: (snapshot) => {
        setEquipmentSnapshot(snapshot);
      },
      onTeamSnapshot: (snapshot) => {
        setTeamSnapshot(snapshot);
      },
      onVoiceStateChange: (recording) => {
        setVoiceRecording(recording);
      },
      onSheetChange: (payload) => {
        sheetOpenRef.current = payload !== null;
        setSheetPayload(payload);
      },
      isSheetOpen: () => sheetOpenRef.current,
      setScannerOpen: (open) => {
        scannerOpenRef.current = open;
        setScannerOpen(open);
      },
      isScannerOpen: () => scannerOpenRef.current,
    });

    return () => {
      controllerRef.current = null;
      setControllerApi(null);
      scannerOpenRef.current = false;
      sheetOpenRef.current = false;
      setScannerOpen(false);
      setSheetPayload(null);
      cleanup();
    };
  }, []);

  const navElement = (
    <AppNav
      activeView={activeView}
      onSelect={(view) => controllerRef.current?.selectView(view)}
    />
  );

  return (
    <div ref={rootRef} className="ec-mobile-root" dir="rtl">
      <div id="a4-sheet" className="mobile-print-sheet" />

      <div className={cn('app-shell', activeView === 'home' && 'home-shell')} dir="rtl">
        {/* Brand Splash Screen */}
        <div className="ec-splash" id="ec-splash" aria-hidden="true">
          <div className="ec-splash-logo-wrap">
            <img
              className="ec-splash-logo ec-splash-logo--light"
              src="/assets/aistudio/mechanix-logo-light.png"
              alt="MECHANIX"
              decoding="async"
            />
            <img
              className="ec-splash-logo ec-splash-logo--dark"
              src="/assets/aistudio/mechanix-logo-dark.png"
              alt="MECHANIX"
              decoding="async"
            />
          </div>
          <div className="ec-splash-sub">אלקטרו-מכניקה · ברזילי</div>
          <div className="ec-splash-bar" />
        </div>

        {homeSnapshot && (
          <AppHeader
            snapshot={homeSnapshot}
            isWideScreen={isWideScreen}
            navSlot={isWideScreen ? navElement : undefined}
            searchQuery={searchQuery}
            searchResults={searchResults}
            voiceRecording={voiceRecording}
            onSearchChange={handleSearchChange}
            onSearchBlur={(q) => controllerRef.current?.saveSearchQuery(q)}
            onClearSearch={handleClearSearch}
            onClearHistory={() => controllerRef.current?.clearSearchQueries()}
            onSelectResult={handleSelectSearchResult}
            onToggleTheme={() => controllerRef.current?.toggleTheme()}
            onOpenProfile={() => controllerRef.current?.openProfileSheet()}
            onOpenAlerts={() => controllerRef.current?.openAlertsSheet()}
            onOpenScanner={() => controllerRef.current?.openBarcodeScanner()}
            onToggleVoice={() =>
              controllerRef.current?.toggleVoiceSearch((text) => {
                setSearchQuery(text);
                if (controllerRef.current) {
                  setSearchResults(controllerRef.current.search(text));
                }
              })
            }
          />
        )}

        {/* Scrollable App Viewport */}
        <div className="app-scroll" id="app-scroll">
          <div className={cn('view-panel', activeView === 'home' && 'active')} id="view-home">
            {homeSnapshot && (
              <HomeView
                snapshot={homeSnapshot}
                hidden={searchQuery.trim().length > 0}
                api={controllerApi}
              />
            )}
          </div>

          <div
            className={cn('view-panel', activeView === 'schedule' && 'active')}
            id="view-schedule"
          >
            <div id="schedule-board-mount">
              {activeView === 'schedule' && (
                <Suspense
                  fallback={
                    <div
                      dir="rtl"
                      className="flex min-h-[var(--measure-320px)] items-center justify-center text-sm text-[var(--eh-text-muted)]"
                      role="status"
                    >
                      טוען לוח טיפולים...
                    </div>
                  }
                >
                  <ScheduleBoard onOpenInspections={() => controllerRef.current?.selectView('inspections')} />
                </Suspense>
              )}
            </div>
          </div>

          <div
            className={cn('view-panel', activeView === 'inspections' && 'active')}
            id="view-inspections"
          >
            {inspectionsSnapshot && (
              <InspectionsView
                snapshot={inspectionsSnapshot}
                onBack={() => controllerRef.current?.goBackOneStep()}
                onOpenRecords={() => controllerRef.current?.openRecordsSheet()}
                onSearchChange={(q) => controllerRef.current?.setInspSearch(q)}
                onFreqChange={(freq) => controllerRef.current?.setInspFreqFilter(freq)}
                onOpenForm={(id) => controllerRef.current?.openInspectionForm(id)}
                onToggleCheck={(idx) => controllerRef.current?.toggleInspCheck(idx)}
                onAddItemNote={(num) => controllerRef.current?.addInspItemNote(num)}
                onNotesChange={(notes) => controllerRef.current?.setInspNotes(notes)}
                onSign={(dataUrl) => controllerRef.current?.signInspDraft(dataUrl)}
                onClearSignature={() => controllerRef.current?.clearInspSignature()}
                onExpandSignature={() => controllerRef.current?.openLargeSignatureSheet()}
                onSaveForm={() => controllerRef.current?.saveInspForm()}
                onPrintForm={() => controllerRef.current?.printInspForm()}
              />
            )}
          </div>

          <div
            className={cn('view-panel', activeView === 'equipment' && 'active')}
            id="view-equipment"
          >
            {equipmentSnapshot && (
              <EquipmentView
                snapshot={equipmentSnapshot}
                onBack={() => controllerRef.current?.goBackOneStep()}
                onSearchChange={(q) => controllerRef.current?.setEqSearch(q)}
                onOpenTopCat={(catId) => controllerRef.current?.openEqTopCat(catId)}
                onOpenGroup={(groupId, catId) =>
                  controllerRef.current?.openEqGroup(groupId, catId)
                }
                onOpenLocation={(idx) => controllerRef.current?.openEqLocation(idx)}
              />
            )}
          </div>

          <div className={cn('view-panel', activeView === 'team' && 'active')} id="view-team">
            {teamSnapshot && (
              <TeamView
                snapshot={teamSnapshot}
                onBack={() => controllerRef.current?.goBackOneStep()}
                onToggleFavOnly={() => controllerRef.current?.toggleTeamFavOnly()}
                onSearchChange={(q) => controllerRef.current?.setTeamSearch(q)}
                onToggleFavorite={(favKey, selected) =>
                  controllerRef.current?.toggleTeamFavorite(favKey, selected)
                }
                onOpenContact={(personIdx) => controllerRef.current?.openTeamContact(personIdx)}
                onContactAction={(action, name, val) =>
                  controllerRef.current?.notifyContactAction(action, name, val)
                }
              />
            )}
          </div>
        </div>

        {!isWideScreen ? navElement : null}
      </div>

      {sheetPayload && (
        <Suspense fallback={null}>
          <AppSheetHost
            payload={sheetPayload}
            isWideScreen={isWideScreen}
            actions={sheetActions}
          />
        </Suspense>
      )}
      {scannerOpen && (
        <Suspense fallback={null}>
          <ScannerDialog
            open={scannerOpen}
            onOpenChange={handleScannerOpenChange}
            onDetected={handleBarcodeDetected}
          />
        </Suspense>
      )}
    </div>
  );
}
