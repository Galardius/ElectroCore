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

  const handleOpenInspection = (templateId: string) => {
    setInspectionTemplateId(templateId);
    setActiveRoute('inspection');
  };

  const renderContent = () => {
    switch (activeRoute) {
      case 'home':
        return <HomePage onNavigate={setActiveRoute} />;
      case 'inspection':
        return <InspectionPage initialTemplateId={inspectionTemplateId} />;
      case 'maintenance':
        return <MaintenancePage onOpenInspection={handleOpenInspection} />;
      case 'equipment':
        return <EquipmentPage />;
      case 'guides':
        return <GuidesPage />;
      case 'contacts':
        return <ContactsPage />;
      case 'simulators':
        return <SimulatorsPage />;
      default:
        return <HomePage onNavigate={setActiveRoute} />;
    }
  };

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      navItems={PRIMARY_NAV_ITEMS}
    >
      {renderContent()}
    </AppShell>
  );
}
