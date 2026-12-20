import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { PRIMARY_NAV_ITEMS } from '../domain/navigation';
import type { RouteId } from '../domain/types';
import { HomePage } from '../features/home/HomePage';
import { AppShell } from '../shared/AppShell';
import { RouteLoadingFallback } from '../shared/RouteLoadingFallback';

const loadContacts = () =>
  import('../features/contacts/ContactsPage').then((m) => ({ default: m.ContactsPage }));
const loadEquipment = () =>
  import('../features/equipment/EquipmentPage').then((m) => ({ default: m.EquipmentPage }));
const loadGuides = () =>
  import('../features/guides/GuidesPage').then((m) => ({ default: m.GuidesPage }));
const loadInspection = () =>
  import('../features/inspection/InspectionPage').then((m) => ({ default: m.InspectionPage }));
const loadMaintenance = () =>
  import('../features/maintenance/MaintenancePage').then((m) => ({ default: m.MaintenancePage }));
const MobileApp = lazy(() => import('../mobile/MobileApp'));

const MOBILE_MEDIA_QUERY = '(max-width: 768px)';
const FORCE_DESKTOP_KEY = 'ec-force-desktop';
const DEFAULT_VIEWPORT_CONTENT = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
const DESKTOP_VIEWPORT_CONTENT = 'width=1280';

function readForcedDesktopFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(FORCE_DESKTOP_KEY) === '1';
  } catch {
    return false;
  }
}

function isMobilePath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/mobile' || window.location.pathname.startsWith('/mobile/');
}

function getInitialMobileMode(): boolean {
  if (typeof window === 'undefined') return false;
  if (isMobilePath()) {
    try {
      window.sessionStorage.removeItem(FORCE_DESKTOP_KEY);
    } catch {
      /* ignored */
    }
    return true;
  }
  try {
    if (window.sessionStorage.getItem(FORCE_DESKTOP_KEY) === '1') {
      return false;
    }
  } catch {
    /* ignored */
  }
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

const ContactsPage = lazy(loadContacts);
const EquipmentPage = lazy(loadEquipment);
const GuidesPage = lazy(loadGuides);
const InspectionPage = lazy(loadInspection);
const MaintenancePage = lazy(loadMaintenance);

const ROUTE_PREFETCHERS: Partial<Record<RouteId, () => Promise<unknown>>> = {
  contacts: loadContacts,
  equipment: loadEquipment,
  guides: loadGuides,
  inspection: loadInspection,
  maintenance: loadMaintenance,
};

const VALID_ROUTES = new Set<RouteId>([
  'home',
  'maintenance',
  'inspection',
  'equipment',
  'guides',
  'contacts',
]);

interface ParsedRouteState {
  route: RouteId;
  query: string;
  templateId?: string;
}

function parseHashLocation(): ParsedRouteState {
  if (typeof window === 'undefined') {
    return { route: 'home', query: '' };
  }

  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, searchPart = ''] = raw.split('?');
  const candidate = (pathPart || 'home') as RouteId;
  const route: RouteId = VALID_ROUTES.has(candidate) ? candidate : 'home';
  const params = new URLSearchParams(searchPart);

  return {
    route,
    query: params.get('q') ?? '',
    templateId: params.get('tpl') ?? undefined,
  };
}

function buildHash(route: RouteId, params?: { q?: string; tpl?: string }): string {
  const search = new URLSearchParams();
  if (params?.q?.trim()) {
    search.set('q', params.q.trim());
  }
  if (params?.tpl?.trim()) {
    search.set('tpl', params.tpl.trim());
  }
  const qs = search.toString();
  return `#/${route}${qs ? `?${qs}` : ''}`;
}

type NavDirection = 'none' | 'forward' | 'backward';

const ROUTE_INDEX_MAP = new Map<RouteId, number>(
  PRIMARY_NAV_ITEMS.map((item, index) => [item.id, index]),
);

function getNavDirection(fromRoute: RouteId, toRoute: RouteId): NavDirection {
  if (fromRoute === toRoute) return 'none';
  const fromIdx = ROUTE_INDEX_MAP.get(fromRoute) ?? 0;
  const toIdx = ROUTE_INDEX_MAP.get(toRoute) ?? 0;
  return toIdx > fromIdx ? 'forward' : 'backward';
}

export function App() {
  const [isMobileView, setIsMobileView] = useState<boolean>(getInitialMobileMode);
  const [isForcedDesktop, setIsForcedDesktop] = useState<boolean>(() => !isMobilePath() && readForcedDesktopFlag());
  const [initialLocation] = useState<ParsedRouteState>(parseHashLocation);
  const [routeState, setRouteState] = useState<{
    route: RouteId;
    direction: NavDirection;
  }>(() => ({
    route: initialLocation.route,
    direction: 'none',
  }));
  const activeRoute = routeState.route;
  const [inspectionTemplateId, setInspectionTemplateId] = useState<string | undefined>(
    initialLocation.route === 'inspection' ? initialLocation.templateId : undefined,
  );
  const [inspectionKey, setInspectionKey] = useState(0);
  const [equipmentQuery, setEquipmentQuery] = useState(
    initialLocation.route === 'equipment' ? initialLocation.query : '',
  );
  const [guidesQuery, setGuidesQuery] = useState(
    initialLocation.route === 'guides' ? initialLocation.query : '',
  );
  const [contactsQuery, setContactsQuery] = useState(
    initialLocation.route === 'contacts' ? initialLocation.query : '',
  );

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleViewportChange = (e: MediaQueryListEvent) => {
      if (isMobilePath()) {
        setIsMobileView(true);
        return;
      }
      try {
        if (window.sessionStorage.getItem(FORCE_DESKTOP_KEY) === '1') {
          return;
        }
      } catch {
        /* ignored */
      }
      setIsMobileView(e.matches);
    };

    mq.addEventListener('change', handleViewportChange);
    return () => mq.removeEventListener('change', handleViewportChange);
  }, []);

  const handleSwitchToDesktop = useCallback(() => {
    try {
      window.sessionStorage.setItem(FORCE_DESKTOP_KEY, '1');
    } catch {
      /* ignored */
    }
    if (isMobilePath()) {
      window.history.replaceState(null, '', '/');
    }
    setIsForcedDesktop(true);
    setIsMobileView(false);
  }, []);

  const handleSwitchToMobile = useCallback(() => {
    try {
      window.sessionStorage.removeItem(FORCE_DESKTOP_KEY);
    } catch {
      /* ignored */
    }
    setIsForcedDesktop(false);
    setIsMobileView(true);
  }, []);

  useEffect(() => {
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    const isSmallDevice = window.screen.width <= 1024;
    if (isForcedDesktop && !isMobileView) {
      document.documentElement.setAttribute('data-force-desktop', '1');
      if (viewportMeta && isSmallDevice) {
        viewportMeta.setAttribute('content', DESKTOP_VIEWPORT_CONTENT);
      }
    } else {
      document.documentElement.removeAttribute('data-force-desktop');
      if (viewportMeta) {
        viewportMeta.setAttribute('content', DEFAULT_VIEWPORT_CONTENT);
      }
    }

    return () => {
      document.documentElement.removeAttribute('data-force-desktop');
      if (viewportMeta) {
        viewportMeta.setAttribute('content', DEFAULT_VIEWPORT_CONTENT);
      }
    };
  }, [isForcedDesktop, isMobileView]);

  useEffect(() => {
    const syncFromHash = () => {
      const next = parseHashLocation();
      setRouteState((prev) => ({
        route: next.route,
        direction: getNavDirection(prev.route, next.route),
      }));
      if (next.route === 'equipment') {
        setEquipmentQuery(next.query);
      } else if (next.route === 'guides') {
        setGuidesQuery(next.query);
      } else if (next.route === 'contacts') {
        setContactsQuery(next.query);
      } else if (next.route === 'inspection' && next.templateId) {
        setInspectionTemplateId(next.templateId);
        setInspectionKey((prev) => prev + 1);
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (!isMobileView) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeRoute, isMobileView]);

  const handlePrefetchRoute = useCallback((route: RouteId) => {
    ROUTE_PREFETCHERS[route]?.();
  }, []);

  const handleNavigate = useCallback((route: RouteId, query?: string) => {
    const normalizedQuery = query ?? '';
    if (route === 'equipment') {
      setEquipmentQuery(normalizedQuery);
    } else if (route === 'guides') {
      setGuidesQuery(normalizedQuery);
    } else if (route === 'contacts') {
      setContactsQuery(normalizedQuery);
    }
    setRouteState((prev) => ({
      route,
      direction: getNavDirection(prev.route, route),
    }));

    const nextHash = buildHash(route, { q: normalizedQuery });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleOpenInspection = useCallback((templateId: string) => {
    setInspectionTemplateId(templateId);
    setInspectionKey((prev) => prev + 1);
    setRouteState((prev) => ({
      route: 'inspection',
      direction: getNavDirection(prev.route, 'inspection'),
    }));

    const nextHash = buildHash('inspection', { tpl: templateId });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  if (isMobileView) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <MobileApp onSwitchToDesktop={handleSwitchToDesktop} />
      </Suspense>
    );
  }

  const renderContent = () => {
    switch (activeRoute) {
      case 'home':
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenInspection={handleOpenInspection}
          />
        );
      case 'inspection':
        return (
          <InspectionPage
            key={inspectionKey}
            initialTemplateId={inspectionTemplateId}
          />
        );
      case 'maintenance':
        return <MaintenancePage onOpenInspection={handleOpenInspection} />;
      case 'equipment':
        return <EquipmentPage key={equipmentQuery} initialQuery={equipmentQuery} />;
      case 'guides':
        return <GuidesPage key={guidesQuery} initialQuery={guidesQuery} />;
      case 'contacts':
        return <ContactsPage key={contactsQuery} initialQuery={contactsQuery} />;
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenInspection={handleOpenInspection}
          />
        );
    }
  };

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={(route) => handleNavigate(route)}
      onPrefetchRoute={handlePrefetchRoute}
      navItems={PRIMARY_NAV_ITEMS}
      onSwitchToMobile={handleSwitchToMobile}
      isForcedDesktop={isForcedDesktop}
    >
      <Suspense fallback={<RouteLoadingFallback />}>
        <div
          key={activeRoute}
          className="route-stage"
          data-nav-dir={routeState.direction}
        >
          {renderContent()}
        </div>
      </Suspense>
    </AppShell>
  );
}
