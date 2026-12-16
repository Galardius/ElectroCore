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

export function App() {
  const [initialLocation] = useState<ParsedRouteState>(parseHashLocation);
  const [activeRoute, setActiveRoute] = useState<RouteId>(initialLocation.route);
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
    const syncFromHash = () => {
      const next = parseHashLocation();
      setActiveRoute(next.route);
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
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeRoute]);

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
    setActiveRoute(route);

    const nextHash = buildHash(route, { q: normalizedQuery });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleOpenInspection = useCallback((templateId: string) => {
    setInspectionTemplateId(templateId);
    setInspectionKey((prev) => prev + 1);
    setActiveRoute('inspection');

    const nextHash = buildHash('inspection', { tpl: templateId });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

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
    >
      <Suspense fallback={<RouteLoadingFallback />}>
        <div key={activeRoute} className="route-stage">
          {renderContent()}
        </div>
      </Suspense>
    </AppShell>
  );
}
