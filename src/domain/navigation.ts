import uiText from '../content/ui.he.json';
import type { NavItem } from './types';

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: uiText.nav.home, shortLabel: uiText.navShort.home },
  { id: 'maintenance', label: uiText.nav.maintenance, shortLabel: uiText.navShort.maintenance },
  { id: 'inspection', label: uiText.nav.inspection, shortLabel: uiText.navShort.inspection },
  { id: 'equipment', label: uiText.nav.equipment, shortLabel: uiText.navShort.equipment },
  { id: 'guides', label: uiText.nav.guides, shortLabel: uiText.navShort.guides },
  { id: 'contacts', label: uiText.nav.contacts, shortLabel: uiText.navShort.contacts },
];
