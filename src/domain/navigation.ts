import uiText from '../content/ui.he.json';
import type { NavItem } from './types';

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: uiText.nav.home },
  { id: 'inspection', label: uiText.nav.inspection },
  { id: 'maintenance', label: uiText.nav.maintenance },
  { id: 'equipment', label: uiText.nav.equipment },
  { id: 'guides', label: uiText.nav.guides },
  { id: 'contacts', label: uiText.nav.contacts },
  { id: 'simulators', label: uiText.nav.simulators },
];
