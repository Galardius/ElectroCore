import type { AuditLogEntry, AuthProvider } from '../auth/authProvider';
import {
  exportBackupJson,
  loadDomainState,
  parseBackupJson,
  saveDomainState,
} from './localRepository';
import type { LoadDomainResult, SaveResult } from './localRepository';
import type { DomainPersistedState } from './schema';

export type RepositoryMode = 'local' | 'http';

export interface MechanixRepository {
  readonly mode: RepositoryMode;
  loadState(fallbackFactory: () => DomainPersistedState): Promise<LoadDomainResult>;
  saveState(state: DomainPersistedState): Promise<SaveResult>;
  appendAuditLog(entry: AuditLogEntry): Promise<SaveResult>;
  exportBackup(state: DomainPersistedState): Promise<string>;
  importBackup(rawJson: string): Promise<{ ok: boolean; state?: DomainPersistedState; error?: string }>;
}

/**
 * LocalStorage-backed implementation of MechanixRepository.
 * Preserves 100% offline/demo pilot compatibility while adhering to the async Backend contract.
 */
export class LocalStorageRepository implements MechanixRepository {
  readonly mode: RepositoryMode = 'local';
  private readonly authProvider?: AuthProvider;

  constructor(authProvider?: AuthProvider) {
    this.authProvider = authProvider;
  }

  async loadState(fallbackFactory: () => DomainPersistedState): Promise<LoadDomainResult> {
    return loadDomainState(fallbackFactory);
  }

  async saveState(state: DomainPersistedState): Promise<SaveResult> {
    return saveDomainState(state);
  }

  async appendAuditLog(entry: AuditLogEntry): Promise<SaveResult> {
    if (this.authProvider) {
      this.authProvider.appendAuditEntry({
        timestamp: entry.timestamp,
        actor_id: entry.actor_id,
        actor_role: entry.actor_role,
        action: entry.action,
        entity_id: entry.entity_id,
        details: entry.details,
      });
    }
    return { ok: true };
  }

  async exportBackup(state: DomainPersistedState): Promise<string> {
    return exportBackupJson(state);
  }

  async importBackup(rawJson: string): Promise<{ ok: boolean; state?: DomainPersistedState; error?: string }> {
    const parsed = parseBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const saved = saveDomainState(parsed.state);
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }
    return { ok: true, state: parsed.state };
  }
}
