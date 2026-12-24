import type { User, UserRole } from '../types/domain';

export type AuthMode = 'demo_local' | 'authenticated_session';

export interface AuthSession {
  user: User;
  mode: AuthMode;
  issuedAt: string;
  accessToken?: string;
}

export type AuditAction =
  | 'sign_inspection'
  | 'close_corrective_action'
  | 'update_equipment_status'
  | 'return_to_service'
  | 'import_backup'
  | 'switch_demo_user';

export interface AuditLogEntry {
  audit_id: string;
  timestamp: string;
  actor_id: string;
  actor_role: UserRole;
  auth_mode: AuthMode;
  action: AuditAction;
  entity_id: string;
  details: string;
}

export interface AuthProvider {
  readonly mode: AuthMode;
  getSession(): AuthSession | null;
  getAccessToken(): string | null;
  switchDemoUser?(userId: string): AuthSession | null;
  signOut(): void;
  appendAuditEntry(entry: Omit<AuditLogEntry, 'audit_id' | 'auth_mode'>): AuditLogEntry;
  listAuditEntries(): AuditLogEntry[];
}

export const AUTH_SESSION_STORAGE_KEY = 'mechanix_2_auth_session_v1';
export const AUDIT_LOG_STORAGE_KEY = 'mechanix_2_audit_log_v1';
const MAX_AUDIT_ENTRIES = 500;

/**
 * Local demo / offline-pilot AuthProvider.
 * Persists the selected demo user separately from domain data and records
 * a bounded audit trail for all sensitive operational actions.
 * In production, replace with an OIDC / Hospital SSO AuthProvider implementing AuthProvider.
 */
export class LocalDemoAuthProvider implements AuthProvider {
  readonly mode: AuthMode = 'demo_local';
  private readonly users: User[];

  constructor(users: User[]) {
    this.users = users;
  }

  getSession(): AuthSession | null {
    const fallbackUser = this.users[0];
    if (!fallbackUser) return null;

    try {
      const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AuthSession> & { user_id?: string };
        const matched =
          this.users.find((u) => u.user_id === parsed.user?.user_id || u.user_id === parsed.user_id) ??
          fallbackUser;
        return {
          user: matched,
          mode: this.mode,
          issuedAt: typeof parsed.issuedAt === 'string' ? parsed.issuedAt : new Date().toISOString(),
        };
      }
    } catch {
      // Ignore corrupt session storage and fall back to default demo user
    }

    return {
      user: fallbackUser,
      mode: this.mode,
      issuedAt: new Date().toISOString(),
    };
  }

  getAccessToken(): string | null {
    return null;
  }

  switchDemoUser(userId: string): AuthSession | null {
    const target = this.users.find((u) => u.user_id === userId);
    if (!target) return null;

    const session: AuthSession = {
      user: target,
      mode: this.mode,
      issuedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Non-fatal in private/quota-limited storage
    }
    return session;
  }

  signOut(): void {
    try {
      localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  appendAuditEntry(entry: Omit<AuditLogEntry, 'audit_id' | 'auth_mode'>): AuditLogEntry {
    const fullEntry: AuditLogEntry = {
      ...entry,
      audit_id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      auth_mode: this.mode,
    };

    const existing = this.listAuditEntries();
    const next = [fullEntry, ...existing].slice(0, MAX_AUDIT_ENTRIES);
    try {
      localStorage.setItem(AUDIT_LOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors on secondary audit log
    }
    return fullEntry;
  }

  listAuditEntries(): AuditLogEntry[] {
    try {
      const raw = localStorage.getItem(AUDIT_LOG_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as AuditLogEntry[]) : [];
    } catch {
      return [];
    }
  }
}
