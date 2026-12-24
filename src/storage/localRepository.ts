import {
  CURRENT_SCHEMA_VERSION,
  hydrateDomainState,
  validateDomainState,
} from './schema';
import type { DomainPersistedState, UiPrefsState } from './schema';

export const DOMAIN_STORAGE_KEY = 'mechanix_2_ssot_v1';
export const UI_PREFS_STORAGE_KEY = 'mechanix_2_ui_prefs_v1';
export const CORRUPT_BACKUP_PREFIX = 'mechanix_2_corrupt_backup_';

export interface LoadDomainResult {
  state: DomainPersistedState;
  recoveredFromCorruption: boolean;
  backupKey?: string;
}

export interface SaveResult {
  ok: boolean;
  error?: string;
  isQuotaError?: boolean;
}

function isQuotaExceededError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    /quota/i.test(err.message)
  );
}

/**
 * Loads domain state from localStorage.
 * If stored JSON is corrupted or fails schema validation, it is quarantined under
 * a timestamped backup key instead of being silently overwritten.
 */
export function loadDomainState(fallbackFactory: () => DomainPersistedState): LoadDomainResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(DOMAIN_STORAGE_KEY);
  } catch {
    return { state: fallbackFactory(), recoveredFromCorruption: false };
  }

  if (!raw) {
    return { state: fallbackFactory(), recoveredFromCorruption: false };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (validateDomainState(parsed)) {
      return {
        state: hydrateDomainState(parsed),
        recoveredFromCorruption: false,
      };
    }
  } catch {
    // Fall through to quarantine
  }

  // Quarantine corrupted/partial raw snapshot so user data is never silently destroyed
  const backupKey = `${CORRUPT_BACKUP_PREFIX}${Date.now()}`;
  try {
    localStorage.setItem(backupKey, raw);
  } catch {
    // Best-effort quarantine
  }

  return {
    state: fallbackFactory(),
    recoveredFromCorruption: true,
    backupKey,
  };
}

export function saveDomainState(state: DomainPersistedState): SaveResult {
  try {
    const serialized = JSON.stringify({
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    });
    localStorage.setItem(DOMAIN_STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err) {
    const quota = isQuotaExceededError(err);
    return {
      ok: false,
      isQuotaError: quota,
      error: quota
        ? 'אחסון הדפדפן מלא (QuotaExceededError). מומלץ לייצא גיבוי JSON ולפנות מקום לפני שמירה נוספת.'
        : 'שגיאה בשמירת הנתונים בדפדפן (LocalStorage חסום או לא זמין).',
    };
  }
}

export function loadUiPrefs(defaultUserId = 'u-shimon'): UiPrefsState {
  try {
    const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UiPrefsState>;
      return {
        currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : '',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    }
    // Backwards-compatibility: migrate theme/user from v1 domain key if present
    const legacyRaw = localStorage.getItem(DOMAIN_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<UiPrefsState>;
      return {
        currentUserId: typeof legacy.currentUserId === 'string' ? legacy.currentUserId : defaultUserId,
        theme: legacy.theme === 'dark' ? 'dark' : 'light',
      };
    }
  } catch {
    return { currentUserId: '', theme: 'light' };
  }
  return { currentUserId: defaultUserId, theme: 'light' };
}

export function saveUiPrefs(prefs: UiPrefsState): void {
  try {
    localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore non-critical UI pref storage error
  }
}

export function exportBackupJson(state: DomainPersistedState): string {
  return JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      app: 'MECHANIX 2.0',
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    },
    null,
    2
  );
}

export function parseBackupJson(
  rawJson: string
): { ok: true; state: DomainPersistedState } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!validateDomainState(parsed)) {
      return {
        ok: false,
        error: 'קובץ הגיבוי אינו תואם למבנה הנתונים של MECHANIX (חסרים שדות חובה).',
      };
    }
    return { ok: true, state: hydrateDomainState(parsed) };
  } catch {
    return { ok: false, error: 'קובץ הגיבוי אינו קובץ JSON תקין.' };
  }
}
