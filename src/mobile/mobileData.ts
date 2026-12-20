import checklistsData from '../data/checklists.json';
import contactsData from '../data/contacts.json';
import equipmentData from '../data/equipment.json';
import mobileCatalogData from '../data/mobileCatalog.json';
import schedulesData from '../data/schedules.json';
import troubleshootingData from '../data/troubleshooting.json';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  ScheduleQuarter,
  TroubleshootingEntry,
} from '../domain/types';
import {
  buildMobileDataset,
  type MobileCatalogSupplement,
  type MobileDataset,
} from './mobileDataBuilder';

export const MOBILE_DATA: MobileDataset = buildMobileDataset({
  equipment: equipmentData as EquipmentItem[],
  contacts: contactsData as ContactEntry[],
  checklists: checklistsData as ChecklistTemplate[],
  schedules: schedulesData as ScheduleQuarter[],
  troubleshooting: troubleshootingData as TroubleshootingEntry[],
  catalog: mobileCatalogData as unknown as MobileCatalogSupplement,
});
