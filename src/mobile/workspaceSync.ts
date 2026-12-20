// Serialize read/modify/write operations across same-origin tabs, including installed windows.
export function writeWorkspace<T>(write: () => T): Promise<T> {
  if (!navigator.locks) return Promise.resolve().then(write);
  return navigator.locks.request('electrocore:storage', write);
}

export function withDraft<T>(drafts: Record<string, T>, id: string, draft?: T) {
  const next = { ...drafts };
  if (draft === undefined) delete next[id];
  else next[id] = draft;
  return next;
}

// The queue doubles as a handoff: the next viewer reloads storage before editing.
export function createEditor(onChange: () => void) {
  let formId: string | null = null;
  let request: AbortController | undefined;
  let writable = false;
  let failed = false;

  function select(id: string | null) {
    if (id === formId) return;
    request?.abort();
    formId = id;
    writable = false;
    failed = false;
    if (!id) return;
    if (!navigator.locks) {
      failed = true;
      return;
    }
    request = new AbortController();
    const { signal } = request;
    void navigator.locks.request('electrocore:form:' + id, { signal }, async () => {
      if (signal.aborted) return;
      const released = new Promise<void>(resolve => {
        signal.addEventListener('abort', () => resolve(), { once: true });
      });
      await writeWorkspace(() => {
        if (signal.aborted) return;
        writable = true;
        onChange();
      });
      await released;
    }).catch(() => {
      if (signal.aborted) return;
      writable = false;
      failed = true;
      onChange();
    });
  }
  return {
    select,
    owns: (id: string) => writable && id === formId,
    get failed() { return failed; },
  };
}
