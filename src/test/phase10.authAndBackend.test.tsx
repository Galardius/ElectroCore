import { describe, expect, it, vi } from 'vitest';
import {
  AUTH_SESSION_STORAGE_KEY,
  LocalDemoAuthProvider,
} from '../auth/authProvider';
import type { AuthProvider } from '../auth/authProvider';
import { SEED_USERS } from '../data/seedData';
import { createMechanixRepository } from '../storage/httpRepository';
import { CURRENT_SCHEMA_VERSION } from '../storage/schema';
import type { DomainPersistedState } from '../storage/schema';

const EMPTY_STATE: DomainPersistedState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  equipment: [],
  schedules: [],
  records: [],
  vendors: [],
  correctiveActions: [],
  rtsHistory: [],
  vendorAlertDays: 45,
};

describe('Phase 10 — Authentication & Backend Adapter Layer', () => {
  it('persists demo auth session separately and records bounded audit log entries', () => {
    const auth = new LocalDemoAuthProvider(SEED_USERS);
    const initial = auth.getSession();
    expect(initial?.mode).toBe('demo_local');
    expect(initial?.user.user_id).toBe(SEED_USERS[0].user_id);

    const targetUser = SEED_USERS[1];
    const switched = auth.switchDemoUser(targetUser.user_id);
    expect(switched?.user.user_id).toBe(targetUser.user_id);
    expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toContain(targetUser.user_id);

    const entry = auth.appendAuditEntry({
      timestamp: '2026-12-24T14:00:00Z',
      actor_id: targetUser.user_id,
      actor_role: targetUser.role,
      action: 'sign_inspection',
      entity_id: 'AC-11',
      details: 'Signed scheduled autoclave inspection',
    });

    expect(entry.auth_mode).toBe('demo_local');
    expect(auth.listAuditEntries().length).toBe(1);
    expect(auth.listAuditEntries()[0].entity_id).toBe('AC-11');
  });

  it('defaults to LocalStorageRepository when no API URL is configured', async () => {
    const auth = new LocalDemoAuthProvider(SEED_USERS);
    const repo = createMechanixRepository({ authProvider: auth });

    expect(repo.mode).toBe('local');
    const saveRes = await repo.saveState(EMPTY_STATE);
    expect(saveRes.ok).toBe(true);
  });

  it('selects HttpApiRepository when apiBaseUrl is provided, sends Bearer token, and handles HTTP errors', async () => {
    const mockAuth: AuthProvider = {
      mode: 'authenticated_session',
      getSession: () => ({
        user: SEED_USERS[0],
        mode: 'authenticated_session',
        issuedAt: '2026-12-24T14:00:00Z',
        accessToken: 'jwt-barzilai-test-token',
      }),
      getAccessToken: () => 'jwt-barzilai-test-token',
      signOut: vi.fn(),
      appendAuditEntry: (e) => ({ ...e, audit_id: 'AUD-1', auth_mode: 'authenticated_session' }),
      listAuditEntries: () => [],
    };

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    ).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
    );

    const repo = createMechanixRepository({
      apiBaseUrl: 'https://mechanix-api.barzilai.local/',
      authProvider: mockAuth,
      fetchImpl: mockFetch,
    });

    expect(repo.mode).toBe('http');

    const okRes = await repo.saveState(EMPTY_STATE);
    expect(okRes.ok).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://mechanix-api.barzilai.local/api/v1/state',
      expect.objectContaining({
        method: 'PUT',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-barzilai-test-token',
        }),
      })
    );

    const failRes = await repo.saveState(EMPTY_STATE);
    expect(failRes.ok).toBe(false);
    expect(failRes.error).toContain('403');
  });
});
