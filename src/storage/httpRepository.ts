import type { AuditLogEntry, AuthProvider } from '../auth/authProvider';
import { exportBackupJson, parseBackupJson } from './localRepository';
import type { LoadDomainResult, SaveResult } from './localRepository';
import { LocalStorageRepository } from './repositoryContract';
import type { MechanixRepository, RepositoryMode } from './repositoryContract';
import { hydrateDomainState, validateDomainState } from './schema';
import type { DomainPersistedState } from './schema';

export interface HttpRepositoryConfig {
  baseUrl: string;
  authProvider: AuthProvider;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Production-ready REST adapter implementing MechanixRepository.
 * Automatically attaches Bearer tokens from AuthProvider and normalizes HTTP/network failures.
 */
export class HttpApiRepository implements MechanixRepository {
  readonly mode: RepositoryMode = 'http';
  private readonly baseUrl: string;
  private readonly authProvider: AuthProvider;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(config: HttpRepositoryConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.authProvider = config.authProvider;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    const token = this.authProvider.getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  private async request(path: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await this.fetchImpl(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          ...this.buildHeaders(),
          ...(init.headers as Record<string, string> | undefined),
        },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async loadState(fallbackFactory: () => DomainPersistedState): Promise<LoadDomainResult> {
    try {
      const res = await this.request('/api/v1/state', { method: 'GET' });
      if (!res.ok) {
        return { state: fallbackFactory(), recoveredFromCorruption: false };
      }
      const data: unknown = await res.json();
      if (!validateDomainState(data)) {
        return { state: fallbackFactory(), recoveredFromCorruption: true };
      }
      return { state: hydrateDomainState(data), recoveredFromCorruption: false };
    } catch {
      return { state: fallbackFactory(), recoveredFromCorruption: false };
    }
  }

  async saveState(state: DomainPersistedState): Promise<SaveResult> {
    try {
      const res = await this.request('/api/v1/state', {
        method: 'PUT',
        body: JSON.stringify(state),
      });
      if (!res.ok) {
        return { ok: false, error: `שגיאת שרת בשמירת הנתונים (HTTP ${res.status}).` };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'כשל תקשורת מול שרת הנתונים. הנתונים לא נשמרו.' };
    }
  }

  async appendAuditLog(entry: AuditLogEntry): Promise<SaveResult> {
    try {
      const res = await this.request('/api/v1/audit-log', {
        method: 'POST',
        body: JSON.stringify(entry),
      });
      if (!res.ok) {
        return { ok: false, error: `שגיאת שרת בתיעוד Audit Log (HTTP ${res.status}).` };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'כשל תקשורת בתיעוד Audit Log.' };
    }
  }

  async exportBackup(state: DomainPersistedState): Promise<string> {
    return exportBackupJson(state);
  }

  async importBackup(rawJson: string): Promise<{ ok: boolean; state?: DomainPersistedState; error?: string }> {
    const parsed = parseBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const saved = await this.saveState(parsed.state);
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }
    return { ok: true, state: parsed.state };
  }
}

export interface CreateRepositoryOptions {
  apiBaseUrl?: string;
  authProvider: AuthProvider;
  fetchImpl?: typeof fetch;
}

/**
 * Selects HttpApiRepository when VITE_API_BASE_URL (or explicit apiBaseUrl) is configured;
 * otherwise defaults safely to LocalStorageRepository for offline/local pilot use.
 */
export function createMechanixRepository(options: CreateRepositoryOptions): MechanixRepository {
  const configuredUrl = options.apiBaseUrl?.trim();
  if (configuredUrl) {
    return new HttpApiRepository({
      baseUrl: configuredUrl,
      authProvider: options.authProvider,
      fetchImpl: options.fetchImpl,
    });
  }
  return new LocalStorageRepository(options.authProvider);
}
