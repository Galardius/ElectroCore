import { useMemo, useState } from 'react';
import uiText from '../content/ui.he.json';
import contactsData from '../data/contacts.json';
import type { ContactEntry, DockAction, NavItem, RouteId } from '../domain/types';
import { ContactsPage } from '../features/contacts/ContactsPage';
import { EquipmentPage } from '../features/equipment/EquipmentPage';
import { GuidesPage } from '../features/guides/GuidesPage';
import { HomePage } from '../features/home/HomePage';
import { InspectionPage } from '../features/inspection/InspectionPage';
import { MaintenancePage } from '../features/maintenance/MaintenancePage';
import { SimulatorsPage } from '../features/simulators/SimulatorsPage';
import { AppShell } from '../shared/AppShell';

function getOnCallContact(contacts: ContactEntry[]): ContactEntry | undefined {
  return contacts.find((entry) => entry.id === 'on-call-duty') ?? contacts[0];
}

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('home');
  const [inspectionTemplateId, setInspectionTemplateId] = useState<string | undefined>(
    undefined,
  );

  const navItems: NavItem[] = useMemo(
    () => [
      { id: 'home', label: uiText.nav.home },
      { id: 'inspection', label: uiText.nav.inspection },
      { id: 'maintenance', label: uiText.nav.maintenance },
      { id: 'equipment', label: uiText.nav.equipment },
      { id: 'guides', label: uiText.nav.guides },
      { id: 'contacts', label: uiText.nav.contacts },
      { id: 'simulators', label: uiText.nav.simulators },
    ],
    [],
  );

  const handleOpenInspection = (templateId: string) => {
    setInspectionTemplateId(templateId);
    setActiveRoute('inspection');
  };

  const mobileDockActions: DockAction[] = useMemo(() => {
    const onCall = getOnCallContact(contactsData as ContactEntry[]);
    const phoneDigits = onCall?.phone.replace(/[^\d+]/g, '') ?? '';
    const whatsappDigits = onCall?.whatsapp?.replace(/[^\d]/g, '') ?? '';

    return [
      {
        id: 'call-on-call',
        label: uiText.dock.callOnCall,
        accent: true,
        icon: (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        ),
        onClick: () => {
          if (phoneDigits) {
            window.location.href = `tel:${phoneDigits}`;
          }
        },
      },
      {
        id: 'whatsapp-quick',
        label: uiText.dock.whatsappQuick,
        icon: (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        ),
        onClick: () => {
          if (whatsappDigits) {
            window.open(`https://wa.me/${whatsappDigits}`, '_blank', 'noopener,noreferrer');
          }
        },
      },
    ];
  }, []);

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
      navItems={navItems}
      mobileDockActions={mobileDockActions}
    >
      {renderContent()}
    </AppShell>
  );
}
