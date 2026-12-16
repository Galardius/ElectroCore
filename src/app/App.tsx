import { useState } from 'react';
import { PRIMARY_NAV_ITEMS } from '../domain/navigation';
import type { RouteId } from '../domain/types';
import { ContactsPage } from '../features/contacts/ContactsPage';
import { EquipmentPage } from '../features/equipment/EquipmentPage';
import { GuidesPage } from '../features/guides/GuidesPage';
import { HomePage } from '../features/home/HomePage';
import { InspectionPage } from '../features/inspection/InspectionPage';
import { MaintenancePage } from '../features/maintenance/MaintenancePage';
import { SimulatorsPage } from '../features/simulators/SimulatorsPage';
import { AppShell } from '../shared/AppShell';

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('home');
  const [inspectionTemplateId, setInspectionTemplateId] = useState<string | undefined>(
    undefined,
  );
  const [equipmentQuery, setEquipmentQuery] = useState('');
  const [guidesQuery, setGuidesQuery] = useState('');
  const [contactsQuery, setContactsQuery] = useState('');

  const handleNavigate = (route: RouteId, query?: string) => {
    if (route === 'equipment') {
      setEquipmentQuery(query ?? '');
    } else if (route === 'guides') {
      setGuidesQuery(query ?? '');
    } else if (route === 'contacts') {
      setContactsQuery(query ?? '');
    }
    setActiveRoute(route);
  };

  const handleOpenInspection = (templateId: string) => {
    setInspectionTemplateId(templateId);
    setActiveRoute('inspection');
  };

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
        return <InspectionPage initialTemplateId={inspectionTemplateId} />;
      case 'maintenance':
        return <MaintenancePage onOpenInspection={handleOpenInspection} />;
      case 'equipment':
        return <EquipmentPage initialQuery={equipmentQuery} />;
      case 'guides':
        return <GuidesPage initialQuery={guidesQuery} />;
      case 'contacts':
        return <ContactsPage initialQuery={contactsQuery} />;
      case 'simulators':
        return <SimulatorsPage />;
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
      navItems={PRIMARY_NAV_ITEMS}
    >
      {renderContent()}
    </AppShell>
  );
}
