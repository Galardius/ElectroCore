import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/primitives.css';
import './styles/layout.css';
import './styles/print-a4.css';
import checklistsData from './data/checklists.json';
import contactsData from './data/contacts.json';
import equipmentData from './data/equipment.json';
import schedulesData from './data/schedules.json';
import troubleshootingData from './data/troubleshooting.json';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  ScheduleQuarter,
  TroubleshootingEntry,
} from './domain/types';
import {
  validateChecklists,
  validateContacts,
  validateEquipment,
  validateSchedules,
  validateTroubleshooting,
} from './domain/validateData';
import { App } from './app/App';

if (import.meta.env.DEV) {
  const checklistResult = validateChecklists(checklistsData as ChecklistTemplate[]);
  if (!checklistResult.valid) {
    console.error('Checklist data validation errors:', checklistResult.errors);
  }

  const contactsResult = validateContacts(contactsData as ContactEntry[]);
  if (!contactsResult.valid) {
    console.error('Contacts data validation errors:', contactsResult.errors);
  }

  const equipmentResult = validateEquipment(equipmentData as EquipmentItem[]);
  if (!equipmentResult.valid) {
    console.error('Equipment data validation errors:', equipmentResult.errors);
  }

  const troubleshootingResult = validateTroubleshooting(
    troubleshootingData as TroubleshootingEntry[],
  );
  if (!troubleshootingResult.valid) {
    console.error('Troubleshooting data validation errors:', troubleshootingResult.errors);
  }

  const schedulesResult = validateSchedules(schedulesData as ScheduleQuarter[]);
  if (!schedulesResult.valid) {
    console.error('Schedules data validation errors:', schedulesResult.errors);
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
