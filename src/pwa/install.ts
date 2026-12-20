import { workspace as copy } from '../content/ui.he.json';

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

export function mountPwa(root: HTMLElement) {
  const listeners = new AbortController();
  const { signal } = listeners;
  let install: InstallEvent | undefined;
  let installed = window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  let registration: ServiceWorkerRegistration | undefined;
  let waiting = false;
  let ready = false;
  let offline = !navigator.onLine;
  let probe = 0;
  let retry: number | undefined;

  const notice = document.createElement('div');
  notice.className = 'pwa-notice';
  notice.setAttribute('role', 'status');
  root.querySelector('.app-shell')!.prepend(notice);

  const installButton = document.createElement('button');
  installButton.type = 'button';
  installButton.className = 'action-chip-btn pwa-install';
  installButton.textContent = copy.install;
  root.querySelector('.header-actions')!.prepend(installButton);

  function refresh() {
    notice.textContent = offline ? copy.offline : waiting ? copy.update : '';
    installButton.hidden = installed || !install;
    const status = root.querySelector('#pwa-status');
    if (status) status.textContent = waiting ? copy.update : ready ? copy.ready : copy.unavailable;
    root.querySelector('#pwa-install')?.toggleAttribute('hidden', installed);
    root.querySelector('#pwa-update')?.toggleAttribute('hidden', !registration || waiting);
  }

  async function promptInstall() {
    const event = install;
    install = undefined;
    refresh();
    if (event) {
      try {
        await event.prompt();
        return;
      } catch { /* Show platform instructions below. */ }
    }
    root.querySelector('#pwa-help')?.removeAttribute('hidden');
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    install = event as InstallEvent;
    refresh();
  }, { signal });
  window.addEventListener('appinstalled', () => {
    installed = true;
    install = undefined;
    refresh();
  }, { signal });
  installButton.addEventListener('click', promptInstall);
  // HEAD bypasses the worker's GET cache, even on an offline cold start.
  async function checkConnection() {
    clearTimeout(retry);
    const current = ++probe;
    let reachable = false;
    if (navigator.onLine) {
      try {
        const response = await fetch('/manifest.webmanifest', {
          method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(6000),
        });
        reachable = response.ok;
      } catch { /* Keep the cached workspace usable. */ }
    }
    if (current !== probe || signal.aborted) return;
    offline = !reachable;
    if (offline && navigator.onLine && !document.hidden) {
      retry = window.setTimeout(checkConnection, 10000);
    }
    refresh();
  }

  signal.addEventListener('abort', () => clearTimeout(retry));
  window.addEventListener('online', checkConnection, { signal });
  window.addEventListener('offline', checkConnection, { signal });
  window.addEventListener('focus', () => {
    if (offline) void checkConnection();
  }, { signal });
  refresh();

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void checkConnection();
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(reg => {
      if (signal.aborted) return;
      registration = reg;
      function watch() {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) waiting = true;
          refresh();
        }, { signal });
      }
      reg.addEventListener('updatefound', watch, { signal });
      watch();
      waiting = !!reg.waiting;
      refresh();
      return navigator.serviceWorker.ready.then(() => {
        ready = true;
        refresh();
      });
    }).catch(() => refresh());
  }

  function addSettings(panel: HTMLElement) {
    panel.insertAdjacentHTML('beforeend', `
      <div class="sheet-block pwa-settings">
        <button type="button" class="profile-theme-btn" id="pwa-install">${copy.install}</button>
        <p id="pwa-help" hidden>${copy.installHelp}</p>
        <p role="status" id="pwa-status"></p>
        <button type="button" class="text-link-btn" id="pwa-update">${copy.check}</button>
      </div>`);
    panel.querySelector('#pwa-install')!.addEventListener('click', promptInstall);
    const check = panel.querySelector<HTMLButtonElement>('#pwa-update')!;
    check.addEventListener('click', async () => {
      if (!registration) return;
      check.disabled = true;
      void checkConnection();
      try {
        await registration.update();
        if (!registration.installing && !registration.waiting) check.textContent = copy.current;
      } catch {
        check.textContent = copy.failed;
      } finally {
        check.disabled = false;
      }
    });
    refresh();
  }

  return { addSettings, dispose: () => listeners.abort() };
}
