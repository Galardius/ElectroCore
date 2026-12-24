import type { UserRole } from '../types/domain';

export function isAdminOrManager(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canManageSystemData(role: UserRole): boolean {
  return role === 'admin';
}

export function canAssignSchedule(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canRescheduleTask(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canPerformInspection(role: UserRole): boolean {
  return role === 'admin' || role === 'manager' || role === 'technician';
}

export function canSelectOtherPerformer(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canApproveReturnFromDown(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canReturnFromMaintenance(role: UserRole): boolean {
  return role === 'admin' || role === 'manager' || role === 'technician';
}

export function canSetEquipmentDownOrMaintenance(role: UserRole): boolean {
  return role === 'admin' || role === 'manager' || role === 'technician';
}

export function canCloseCorrectiveAction(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canAddVendorDoc(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function canVerifyVendorDoc(role: UserRole): boolean {
  return role === 'admin' || role === 'manager';
}

export function getRoleLabelHe(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'מנהל מערכת';
    case 'manager':
      return 'מנהל';
    case 'technician':
      return 'טכנאי';
    case 'viewer':
      return 'צופה';
  }
}
