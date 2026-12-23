// @ts-nocheck
import { toast } from 'sonner';
import { mountPwa } from '../pwa/install';
import { workspace as copy } from '../content/ui.he.json';
import { MOBILE_DATA } from './mobileData';
import { clearDraftSignatures, clearSignature, currentSignature, signDraft } from './draftSignature';
import { createEditor, withDraft, writeWorkspace } from './workspaceSync';
import type { HomeSnapshot, MobileControllerApi, MobileControllerBridge, SearchResultItem } from './types/homeBridge';
import type { SheetPayload } from './types/sheetBridge';
import type { InspectionsSnapshot } from './types/viewsBridge';

export type { MobileControllerApi, MobileControllerBridge };

const FREQ_LABELS = {
  m: { label: 'חודשי', cls: 'm' },
  q: { label: 'רבעוני', cls: 'q' },
  y: { label: 'שנתי', cls: 'y' },
  x: { label: 'חיצוני / מוסמך', cls: 'x' },
};

const MONTHS_ALL = [
  { idx: 0, name: 'ינואר', short: 'ינו׳', q: 1 },
  { idx: 1, name: 'פברואר', short: 'פבר׳', q: 1 },
  { idx: 2, name: 'מרץ', short: 'מרץ', q: 1 },
  { idx: 3, name: 'אפריל', short: 'אפר׳', q: 2 },
  { idx: 4, name: 'מאי', short: 'מאי', q: 2 },
  { idx: 5, name: 'יוני', short: 'יוני', q: 2 },
  { idx: 6, name: 'יולי', short: 'יולי', q: 3 },
  { idx: 7, name: 'אוגוסט', short: 'אוג׳', q: 3 },
  { idx: 8, name: 'ספטמבר', short: 'ספט׳', q: 3 },
  { idx: 9, name: 'אוקטובר', short: 'אוק׳', q: 4 },
  { idx: 10, name: 'נובמבר', short: 'נוב׳', q: 4 },
  { idx: 11, name: 'דצמבר', short: 'דצמ׳', q: 4 },
];

export function mountMobileApp(root: HTMLElement, bridge?: MobileControllerBridge): () => void {
  const {
    TECHNICIANS,
    CONTACT_GROUPS,
    ALL_CONTACTS,
    SCHEDULE_ITEMS,
    FULL_INVENTORY,
    FAULT_BOOK,
    MASTER_FORMS,
    FULL_SERIALS,
    FULL_BEDS,
    EQUIPMENT_FULL_CARDS,
    SPECS_MAP,
    EQUIPMENT_DOMAINS,
    EQ_HIERARCHY,
    GROUP_TO_FORM_MAP,
    SHORT_GROUP_LABEL,
    HELP_GUIDES,
  } = MOBILE_DATA;

  const cleanups: Array<() => void> = [];
  const $ = (sel: string) => root.querySelector(sel);
  const $$ = (sel: string) => [...root.querySelectorAll(sel)];
  const refreshIcons = () => {};
  let activeRec: { stop: () => void } | null = null;

function esc(v) {
      return String(v ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
    }

    function stripHtml(s) {
      return String(s || '').replace(/<[^>]+>/g, '').trim();
    }

    function loadStore(key, fallback, legacyKeys = []) {
      try {
        const raw = localStorage.getItem('electrocore_' + key);
        if (raw !== null) return JSON.parse(raw);
        for (const lk of legacyKeys) {
          const lraw = localStorage.getItem(lk);
          if (lraw !== null) {
            try { return JSON.parse(lraw); } catch { return lraw; }
          }
        }
      } catch { /* ignored */ }
      return fallback;
    }

    function saveStore(key, value) {
      try {
        localStorage.setItem('electrocore_' + key, JSON.stringify(value));
        return true;
      } catch {
        showToast('השמירה נכשלה · יש לבדוק שטח אחסון בדפדפן');
        return false;
      }
    }

    function formatTodayHe() {
      const d = new Date();
      return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
    }

    function getLatestRecordsForCurrentMonth() {
      const now = new Date();
      const m = now.getMonth();
      const y = now.getFullYear();
      const recs = loadStore('records', [], ['ec-preview-records']);
      const map = {};
      // Older first so newer overwrites
      [...recs].reverse().forEach(r => {
        const dt = new Date(r.savedAt || 0);
        if (dt.getMonth() === m && dt.getFullYear() === y) {
          map[r.id] = r;
        }
      });
      return map;
    }

    function formById(id) {
      return MASTER_FORMS.find(f => f.id === id) || null;
    }

    function freqClassForHebrew(freq) {
      const s = String(freq || '');
      if (s.includes('חודשי') && !s.includes('תלת')) return 'freq-m';
      if (s.includes('רבעוני') || s.includes('תלת')) return 'freq-q';
      if (s.includes('חיצוני')) return 'freq-x';
      if (s.includes('שנתי')) return 'freq-y';
      return '';
    }

    function showToast(msg) {
      toast(msg, { duration: 2300 });
    }

    /* ============================================================
       APPLICATION STATE
       ============================================================ */
    
    const pwa = mountPwa(root);
    cleanups.push(pwa.dispose);
    const scroller = $('#app-scroll');
    const scrollPositions = {};

    const state = {
      theme: loadStore('theme', 'light', ['mobile_v3_theme']),
      autoTheme: loadStore('theme_auto', true, ['ec-preview-auto']),
      activeTech: loadStore('active_tech', 'יוסי', ['mobile_v3_active_tech']),
      activeView: 'home',
      viewHistory: [],
      schedBy: 'monthly',
      schedMonth: new Date().getMonth(),
      schedFreqFilter: 'all',
      schedSearch: '',
      inspSearch: '',
      inspFreqFilter: 'all',
      activeInspId: null,
      inspDrafts: loadStore('drafts', {}, ['ec-preview-drafts']),
      savedInspections: getLatestRecordsForCurrentMonth(),
      selectedTopCat: null,
      selectedEquipGroup: null,
      eqSearch: '',
      ctSearch: '',
      favOnly: false,
      favorites: loadStore('favorites', [], ['ec-preview-favorites']),
      recentItems: loadStore('recent', [], ['ec-preview-recent']),
      searchQueries: loadStore('queries', [], ['ec-preview-queries']),
      searchQuery: ''
    };

    const readDrafts = () => loadStore('drafts', {}, ['ec-preview-drafts']);
    // Never replace unreadable drafts or history with an empty fallback during a write.
    function readForWrite(key, legacyKey, fallback) {
      const raw = localStorage.getItem('electrocore_' + key) ?? localStorage.getItem(legacyKey);
      if (raw === null) return fallback;
      const value = JSON.parse(raw);
      if (!value || typeof value !== 'object' || Array.isArray(value) !== Array.isArray(fallback)) {
        throw new Error('Invalid workspace collection');
      }
      return value;
    }
    const draftsForWrite = () => readForWrite('drafts', 'ec-preview-drafts', {});
    const readTech = () => loadStore('active_tech', state.activeTech, ['mobile_v3_active_tech']);
    const editor = createEditor(() => {
      state.inspDrafts = readDrafts();
      state.savedInspections = getLatestRecordsForCurrentMonth();
      renderInspectionsView();
      refreshIcons();
    });
    let pendingWrites = 0;
    async function commitLocal(write) {
      pendingWrites++;
      try {
        return await writeWorkspace(write);
      } catch {
        showToast(copy.storageFailed);
        return false;
      } finally {
        pendingWrites--;
      }
    }
    const warnPending = (event) => {
      if (pendingWrites) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener('beforeunload', warnPending);
    cleanups.push(() => {
      editor.select(null);
      window.removeEventListener('beforeunload', warnPending);
    });

    // Clean history management without dead entries
    let suppressPop = false;
    let activeHistoryOverlays = 0;

    function pushNavState() {
      try { history.pushState({ ec: true }, ''); } catch { /* ignored */ }
    }

    function addRecent(kind, id) {
      const add = items => [{ kind, id }, ...items.filter(r => !(r.kind === kind && r.id === id))].slice(0, 4);
      state.recentItems = add(state.recentItems);
      void commitLocal(() => {
        state.recentItems = add(loadStore('recent', [], ['ec-preview-recent']));
        return saveStore('recent', state.recentItems);
      });
    }

    function getDueFormIdsForCurrentMonth() {
      const m = new Date().getMonth();
      const ids = SCHEDULE_ITEMS
        .filter(t => t.month === m)
        .map(t => GROUP_TO_FORM_MAP[t.group]?.[t.freq])
        .filter(id => id && formById(id));
      return [...new Set(ids)];
    }

    function updateAlertBellDot() {
      emitHomeSnapshot();
    }

    /* ============================================================
       THEME & TECHNICIAN
       ============================================================ */
    const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    let themeSwitchTimer: number | null = null;
    function applyTheme(nextTheme, isAuto = false, persist = true, animate = false) {
      const resolved = nextTheme === 'dark' ? 'dark' : 'light';
      const changed = root.getAttribute('data-theme') !== resolved;
      const shouldAnimate = animate && changed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (shouldAnimate) {
        document.documentElement.classList.add('theme-switching');
        if (themeSwitchTimer) clearTimeout(themeSwitchTimer);
        void document.documentElement.offsetHeight;
      }
      state.theme = resolved;
      if (!isAuto) {
        state.autoTheme = false;
        saveStore('theme_auto', false);
      }
      if (persist) saveStore('theme', state.theme);
      root.setAttribute('data-theme', state.theme);
      root.setAttribute('data-mobile-theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
      document.documentElement.setAttribute('data-mobile-theme', state.theme);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--eh-bg').trim());
      emitHomeSnapshot();
      refreshIcons();
      if (shouldAnimate) {
        themeSwitchTimer = window.setTimeout(() => {
          document.documentElement.classList.remove('theme-switching');
          themeSwitchTimer = null;
        }, 260);
      }
    }

    function enableAutoTheme() {
      state.autoTheme = true;
      saveStore('theme_auto', true);
      applyTheme(systemDarkQuery.matches ? 'dark' : 'light', true, true, true);
      showToast('ערכת הנושא מותאמת למכשיר');
    }

    const onSystemThemeChange = () => { if (state.autoTheme) applyTheme(systemDarkQuery.matches ? 'dark' : 'light', true, true, true); };
  systemDarkQuery.addEventListener('change', onSystemThemeChange);

    async function setActiveTechnician(techId) {
      let cleared = false;
      const ok = await commitLocal(() => {
        const drafts = draftsForWrite();
        cleared = techId !== readTech() && clearDraftSignatures(drafts);
        if (cleared && !saveStore('drafts', drafts)) return false;
        if (!saveStore('active_tech', techId)) return false;
        state.inspDrafts = drafts;
        return true;
      });
      if (!ok) return;
      state.activeTech = techId;
      renderAll();
      showToast(cleared ? copy.technicianChanged : `טכנאי פעיל: ${techId}`);
    }

    function renderTechSwitcher() {
      emitHomeSnapshot();
    }

    /* ============================================================
       HOME DASHBOARD RENDERER
       ============================================================ */
    let homeSelectedWeek = Math.min(4, Math.ceil(new Date().getDate() / 7));

    function computeSearchResults(query): SearchResultItem[] {
      const trimmed = String(query || '').trim();
      if (!trimmed) return [];
      const qRaw = trimmed.toLowerCase();
      const qNorm = qRaw.replace(/אוטוקלב\s+(\d+)/, 'אוטוקלב tuttnauer מס׳ $1');

      const matchedCards = Object.values(EQUIPMENT_FULL_CARDS).filter(c =>
        [c.serial, c.name, c.type, c.vendor, c.location, c.pairedUnit].join(' ').toLowerCase().includes(qNorm)
      );
      const matchedForms = MASTER_FORMS.filter(f =>
        `${stripHtml(f.tab)} ${stripHtml(f.title)} ${f.freq}`.toLowerCase().includes(qRaw)
      );
      const matchedFaults = FAULT_BOOK.filter(f =>
        [f.dept, f.machine, f.code, f.symptom, f.solution].join(' ').toLowerCase().includes(qRaw)
      );
      const matchedContacts = ALL_CONTACTS.filter(c =>
        [c.name, c.phone, c.role].join(' ').toLowerCase().includes(qRaw)
      ).slice(0, 5);
      const matchedTasks = SCHEDULE_ITEMS.filter(x =>
        x.month === new Date().getMonth() &&
        [x.group, x.title, x.assignee].join(' ').toLowerCase().includes(qRaw)
      );
      const matchedEquip = [];
      EQUIPMENT_DOMAINS.forEach(d => {
        d.items.forEach(it => {
          if ([d.title, it.name, it.loc, it.vendor, it.note].join(' ').toLowerCase().includes(qRaw)) {
            matchedEquip.push({ domainId: d.id, domainTitle: d.title, ...it });
          }
        });
      });
      const matchedGuides = HELP_GUIDES.filter(g => g.join(' ').toLowerCase().includes(qRaw));

      const results: SearchResultItem[] = [];
      matchedCards.forEach(c => results.push({
        id: `card-${c.serial}`,
        kind: 'card',
        title: c.name,
        subtitle: `${c.location} · סידורי ${c.serial} · כרטיס מלא`,
        serial: c.serial,
      }));
      matchedForms.forEach(f => results.push({
        id: `form-${f.id}`,
        kind: 'form',
        title: stripHtml(f.tab),
        subtitle: `${f.freq} · טופס ביקורת`,
        formId: f.id,
      }));
      matchedFaults.slice(0, 6).forEach(f => results.push({
        id: `fault-${f.id}`,
        kind: 'fault',
        title: f.code ? `${f.machine} · ${f.code}` : f.machine,
        subtitle: `${f.symptom} · ספר תקלות`,
        faultId: f.id,
      }));
      matchedContacts.forEach(c => {
        const idx = ALL_CONTACTS.indexOf(c);
        results.push({
          id: `contact-${idx}`,
          kind: 'contact',
          title: c.name,
          subtitle: c.phone || c.role || 'איש קשר',
          contactIdx: idx,
        });
      });
      matchedTasks.forEach(t => results.push({
        id: `task-${t.id}`,
        kind: 'task',
        title: t.group,
        subtitle: `${t.title} · ${MONTHS_ALL[t.month].name} (${t.weekLabel})`,
        taskId: t.id,
      }));
      matchedEquip.slice(0, 6).forEach((eq, idx) => results.push({
        id: `eq-${eq.domainId}-${idx}`,
        kind: 'equipment',
        title: eq.name,
        subtitle: `${eq.loc} · ${eq.domainTitle}`,
        domainId: eq.domainId,
      }));
      matchedGuides.forEach((g, idx) => results.push({
        id: `guide-${idx}`,
        kind: 'guide',
        title: g[0],
        subtitle: 'מדריך שימוש',
      }));
      return results;
    }

    function buildHomeSnapshot(): HomeSnapshot {
      const now = new Date();
      const monthIdx = now.getMonth();
      const currWeek = Math.min(4, Math.ceil(now.getDate() / 7));
      const techObj = TECHNICIANS.find(t => t.id === state.activeTech) || TECHNICIANS[0];
      const due = getDueFormIdsForCurrentMonth();
      const done = due.filter(id => !!state.savedInspections[id]).length;
      const pct = due.length ? Math.round((done / due.length) * 100) : 0;

      const drafts = Object.entries(state.inspDrafts)
        .filter(([id, d]) => d && d.time && formById(id))
        .sort((a, b) => b[1].time - a[1].time)
        .map(([id, d]) => {
          const f = formById(id);
          return {
            id,
            title: stripHtml(f.tab),
            checkedCount: Object.values(d.checked || {}).filter(Boolean).length,
            totalCount: f.items.length,
          };
        });

      const recentItems = state.recentItems.map(({ kind, id }) => {
        if (kind === 'card') {
          const card = EQUIPMENT_FULL_CARDS[id];
          if (!card) return null;
          return { kind: 'card' as const, id, title: card.name, subtitle: `${card.location} · כרטיס ציוד` };
        }
        const form = formById(id);
        if (!form) return null;
        return { kind: 'form' as const, id, title: stripHtml(form.tab), subtitle: `${form.freq} · טופס ביקורת` };
      }).filter(Boolean);

      const weekRows = [1, 2, 3, 4].map(w => {
        const wTasks = SCHEDULE_ITEMS.filter(x => x.month === monthIdx && x.weeks.includes(w));
        return {
          week: w,
          isCurrent: w === currWeek,
          chips: wTasks.map(it => ({
            id: it.id,
            label: SHORT_GROUP_LABEL[it.group] || it.group,
            freq: it.freq,
            tooltip: `${it.group} · ${it.title}`,
          })),
        };
      });

      const selectedWeekTasks = SCHEDULE_ITEMS
        .filter(x => x.month === monthIdx && x.weeks.includes(homeSelectedWeek))
        .map(it => {
          const fq = FREQ_LABELS[it.freq] || { label: 'תחזוקה', cls: 'm' };
          return {
            id: it.id,
            groupLabel: SHORT_GROUP_LABEL[it.group] || it.group,
            title: it.title,
            assignee: it.assignee,
            freq: it.freq,
            freqLabel: fq.label,
          };
        });

      return {
        activeView: state.activeView,
        theme: state.theme === 'dark' ? 'dark' : 'light',
        techName: techObj.name,
        dateStr: now.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }),
        monthName: MONTHS_ALL[monthIdx].name,
        daysInMonth: new Date(now.getFullYear(), monthIdx + 1, 0).getDate(),
        year: now.getFullYear(),
        doneCount: done,
        dueCount: due.length,
        progressPct: pct,
        hasAlerts: due.some(id => !state.savedInspections[id]),
        faultCount: FAULT_BOOK.length,
        guideCount: HELP_GUIDES.length,
        formCount: MASTER_FORMS.length,
        drafts,
        recentItems,
        monthOverviewLabel: copy.monthOverview,
        weekRows,
        selectedWeek: homeSelectedWeek,
        isSelectedWeekCurrent: homeSelectedWeek === currWeek,
        selectedWeekTasks,
        recentQueries: [...state.searchQueries],
      };
    }

    function emitHomeSnapshot() {
      bridge?.onHomeSnapshot?.(buildHomeSnapshot());
    }

    function renderHomeView() {
      emitHomeSnapshot();
    }

    function handleSearch(query) {
      state.searchQuery = String(query || '').trim();
    }

    /* ============================================================
       SCHEDULE VIEW RENDERER (REPLACED BY REACT ScheduleBoard)
       ============================================================ */
    function renderScheduleView() {
      // Rendered by the dedicated React ScheduleBoard component mounted in #schedule-board-mount.
    }

    function jumpToCurrentMonthSchedule() {
      state.schedMonth = new Date().getMonth();
      state.schedBy = 'monthly';
      if (state.activeView === 'schedule') {
        renderScheduleView();
        refreshIcons();
      } else {
        switchView('schedule');
      }
    }

    /* ============================================================
       INSPECTIONS VIEW (LIST, LIVE PROGRESS, DRAFTS, SIGNATURE, PRINT)
       ============================================================ */
    function openNewInspection() {
      state.activeInspId = null;
      scrollPositions.inspections = 0;
      state.inspFreqFilter = 'all';
      state.inspSearch = '';
      $$('[data-ifreq]').forEach(b => b.classList.toggle('active', b.dataset.ifreq === 'all'));
      $('#insp-search-clear').classList.remove('visible');
      $('#insp-search-input').value = '';
      switchView('inspections');
    }

    function openInspectionForm(formId) {
      if (!formById(formId)) return;
      scrollPositions.inspections = 0;
      addRecent('form', formId);
      if (state.activeView === 'inspections' && !state.activeInspId) pushNavState();
      state.activeInspId = formId;
      if (state.activeView !== 'inspections') {
        switchView('inspections');
      } else {
        renderInspectionsView();
        scroller.scrollTop = 0;
        refreshIcons();
      }
    }

    function updateInspProgressBar() {
      const fill = $('#insp-progress-fill');
      const summary = $('#insp-status-summary');
      if (!fill || !state.activeInspId) return;
      const form = formById(state.activeInspId);
      const draft = state.inspDrafts[state.activeInspId];
      if (!form || !draft) return;
      const total = form.items.length || 1;
      const done = form.items.filter((_, i) => !!draft.checked[i]).length;
      const pct = Math.min(100, Math.round((done / total) * 100));
      fill.style.width = pct + '%';
      if (summary) summary.textContent = `${done} מתוך ${total} סעיפים הושלמו (${pct}%)`;
    }

    async function persistDraft(form, draft) {
      if (!editor.owns(form.id)) return;
      draft.time = Date.now();
      const snapshot = structuredClone(draft);
      const technician = state.activeTech;
      const lbl = $('#draft-state');
      if (lbl) lbl.textContent = copy.draftSaving;
      updateInspProgressBar();
      const ok = await commitLocal(() => {
        if (technician !== readTech()) clearSignature(snapshot);
        return saveStore('drafts', withDraft(draftsForWrite(), form.id, snapshot));
      });
      if (lbl && editor.owns(form.id) && draft === state.inspDrafts[form.id]) {
        lbl.textContent = ok ? copy.draftSaved : copy.storageFailed;
      }
    }

    function openLargeSignatureSheet() {
      const form = formById(state.activeInspId);
      if (!form) return;
      const draft = state.inspDrafts[form.id];
      emitSheet({
        kind: 'signature',
        title: 'חתימה מוגדלת',
        subtitle: 'חתמו בנוחות ולאחר מכן לחצו על אישור חתימה',
        existingSig: draft?.sig || '',
      });
    }

    function printInspectionForm(formId, recordOverride) {
      const form = formById(formId);
      if (!form) return;
      const saved = recordOverride || state.savedInspections[formId] || {
        checked: {}, notes: '', tech: state.activeTech, date: formatTodayHe(), sig: ''
      };
      const items = form.items || [];
      $('#a4-sheet').innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:var(--print-2px) solid var(--print-ink);padding-bottom:var(--print-8px);">
          <div>
            <div style="font-size:var(--print-18px);font-weight:var(--fw-800);">מרכז רפואי ברזילי — אלקטרו-מכניקה</div>
            <div style="font-size:var(--print-14px);font-weight:var(--fw-semibold);margin-top:var(--print-2px);">${stripHtml(form.title)}</div>
          </div>
          <div style="border:var(--print-1_5px) solid var(--print-ink);padding:var(--print-4px) var(--print-10px);border-radius:var(--print-6px);font-weight:var(--fw-bold);">${esc(form.freq)}</div>
        </div>
        ${form.params && form.params.length ? `<div style="margin-top:var(--print-10px);padding:var(--print-8px);border:var(--print-1px) solid var(--print-rule);font-size:var(--print-11px);"><strong>קריטריוני בדיקה:</strong> ${form.params.map(esc).join(' · ')}</div>` : ''}
        <table>
          <thead><tr><th style="width:var(--print-32px)">#</th><th>פריט / מיקום</th><th style="width:var(--print-65px)">בוצע</th></tr></thead>
          <tbody>
            ${items.map((it, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${it}</td>
                <td style="text-align:center;font-weight:var(--fw-bold);">${saved.checked && saved.checked[i] ? '✓' : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="print-notes" style="margin-top:var(--print-12px);border:var(--print-1px) solid var(--print-rule);padding:var(--print-8px);min-height:var(--print-48px);">
          <strong>הערות:</strong> ${esc(saved.notes || '—')}
        </div>
        <div class="print-signoff" style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:var(--print-18px);">
          <div><strong>שם טכנאי:</strong> ${esc(saved.tech || state.activeTech)} &nbsp;&nbsp; <strong>תאריך:</strong> ${esc(saved.date || formatTodayHe())}</div>
          <div>${saved.sig ? `<img src="${esc(saved.sig)}" style="height:var(--print-46px);border-bottom:var(--print-1px) solid var(--print-ink);" alt="חתימה">` : 'חתימה: ________________'}</div>
        </div>
      `;
      showToast('מוכן להדפסה / שמירה כ-PDF');
      setTimeout(() => window.print(), 180);
    }

    function getActiveInspContext() {
      const form = formById(state.activeInspId);
      if (!form) return null;
      if (!state.inspDrafts[form.id]) {
        state.inspDrafts[form.id] = { checked: {}, notes: '', sig: '', time: 0 };
      }
      return { form, draft: state.inspDrafts[form.id] };
    }

    function emitInspectionsSnapshot() {
      editor.select(state.activeView === 'inspections' ? state.activeInspId : null);
      const dueIds = getDueFormIdsForCurrentMonth();
      const pendingCount = dueIds.filter(id => !state.savedInspections[id]).length;
      const currMonthName = MONTHS_ALL[new Date().getMonth()].name;
      updateAlertBellDot();

      const q = state.inspSearch.trim().toLowerCase();
      const filtered = MASTER_FORMS.filter(f => {
        const matchFreq =
          state.inspFreqFilter === 'all' ||
          f.freq === state.inspFreqFilter ||
          (state.inspFreqFilter === 'שנתי' && f.freq.includes('שנתי'));
        const txt = `${stripHtml(f.tab)} ${stripHtml(f.title)} ${f.freq}`.toLowerCase();
        return matchFreq && (!q || txt.includes(q));
      });

      const classifyFormCategory = (f: typeof MASTER_FORMS[number]): string => {
        const text = `${stripHtml(f.tab || '')} ${stripHtml(f.title || '')} ${f.location || ''}`;
        if (/מטבח|מדיח|מזון|קיטור|בישול|מזווה|חימום/.test(text)) return 'מטבח';
        if (/אוטוקלב|עיקור|שטיפה|אולטרה|חיטוי|סטריל|Miele/i.test(text)) return 'עיקור וחיטוי';
        if (/מדחס|משאב|מנדף|מפוח|מיזוג|אוויר|מעלי|דלת|לחץ|תשתית|אוסמוזה|מים/.test(text)) return 'תשתיות';
        return 'מחלקות';
      };

      const freqKeyForHebrew = (freq: string): 'm' | 'q' | 'y' | 'x' => {
        if (freq.includes('חיצוני') || freq.includes('מוסמך')) return 'x';
        if (freq.includes('חודשי')) return 'm';
        if (freq.includes('רבעוני') || freq.includes('תלת')) return 'q';
        return 'y';
      };

      const dueSet = new Set(dueIds);
      const listRows = filtered.map(f => {
        const savedRec = state.savedInspections[f.id];
        return {
          id: f.id,
          title: stripHtml(f.tab || f.title),
          category: classifyFormCategory(f),
          freq: f.freq,
          freqKey: freqKeyForHebrew(f.freq),
          freqClass: freqClassForHebrew(f.freq),
          isDueNow: dueSet.has(f.id),
          isSigned: !!savedRec,
          hasDraft: !!(state.inspDrafts[f.id] && state.inspDrafts[f.id].time),
          lastSignedDate: savedRec?.date || '—',
        };
      });

      if (state.activeInspId && state.activeView === 'inspections') {
        const form = formById(state.activeInspId);
        if (form) {
          const savedRec = state.savedInspections[form.id];
          if (!state.inspDrafts[form.id]) {
            state.inspDrafts[form.id] = { checked: {}, notes: '', sig: '', time: 0 };
          }
          const draft = state.inspDrafts[form.id];
          const items = form.items || [];
          if (draft.sig && !currentSignature(form, draft, state.activeTech)) {
            clearSignature(draft);
            showToast(copy.signatureUnverified);
          }
          const writable = editor.owns(form.id);
          const done = items.filter((_, i) => !!draft.checked[i]).length;
          const pct = items.length ? Math.round((done / items.length) * 100) : 0;
          const snapshot: InspectionsSnapshot = {
            stage: 'exec',
            headerTitle: stripHtml(form.tab || form.title),
            statusSummary: `${done} / ${items.length} סעיפים בוצעו (${pct}%)`,
            search: state.inspSearch,
            freqFilter: state.inspFreqFilter,
            totalForms: MASTER_FORMS.length,
            rows: listRows,
            exec: {
              formId: form.id,
              headerTitle: stripHtml(form.tab || form.title),
              title: stripHtml(form.title),
              freq: form.freq,
              freqClass: freqClassForHebrew(form.freq),
              params: form.params ? form.params.map(p => String(p)) : [],
              items: items.map(it => stripHtml(it)),
              checked: { ...draft.checked },
              notes: draft.notes || '',
              sig: draft.sig || '',
              writable,
              draftStatusText: writable
                ? (draft.time ? copy.draftSaved : 'טופס חדש')
                : (editor.failed ? copy.draftUnavailable : copy.draftBusy),
              checkedCount: done,
              totalCount: items.length,
              progressPct: pct,
              activeTech: state.activeTech,
              todayStr: formatTodayHe(),
              savedRec: savedRec ? { tech: savedRec.tech, date: savedRec.date } : undefined,
            },
          };
          bridge?.onInspectionsSnapshot?.(snapshot);
          return;
        }
        state.activeInspId = null;
      }

      bridge?.onInspectionsSnapshot?.({
        stage: 'list',
        headerTitle: 'ביקורות',
        statusSummary: pendingCount > 0
          ? `${pendingCount} ממתינות לחודש ${currMonthName}`
          : `כל ביקורות ${currMonthName} הושלמו`,
        search: state.inspSearch,
        freqFilter: state.inspFreqFilter,
        totalForms: MASTER_FORMS.length,
        rows: listRows,
      });
    }

    function renderInspectionsView() {
      emitInspectionsSnapshot();
    }

    function saveDraftEdit(form, draft) {
      if (draft.sig && !currentSignature(form, draft, state.activeTech)) {
        clearSignature(draft);
        showToast(copy.signatureExpired);
      }
      persistDraft(form, draft);
      emitInspectionsSnapshot();
    }

    function toggleInspCheck(idx) {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      ctx.draft.checked[idx] = !ctx.draft.checked[idx];
      saveDraftEdit(ctx.form, ctx.draft);
    }

    function addInspItemNote(itemNum) {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      ctx.draft.notes = (ctx.draft.notes || '') + (ctx.draft.notes ? '\n' : '') + `סעיף ${itemNum} — `;
      saveDraftEdit(ctx.form, ctx.draft);
    }

    function setInspNotes(notes) {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      ctx.draft.notes = notes;
      saveDraftEdit(ctx.form, ctx.draft);
    }

    function signInspDraft(dataUrl) {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      signDraft(ctx.form, ctx.draft, state.activeTech, dataUrl);
      persistDraft(ctx.form, ctx.draft);
      emitInspectionsSnapshot();
    }

    function clearInspSignature() {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      clearSignature(ctx.draft);
      persistDraft(ctx.form, ctx.draft);
      emitInspectionsSnapshot();
    }

    async function saveInspForm() {
      const ctx = getActiveInspContext();
      if (!ctx || !editor.owns(ctx.form.id)) return;
      const { form, draft } = ctx;
      const items = form.items || [];
      const sigData = currentSignature(form, draft, state.activeTech);
      if (!sigData) {
        showToast('יש להוסיף חתימה לפני השמירה');
        return;
      }
      const allChecked = items.every((_, i) => !!draft.checked[i]);
      if (!allChecked && !confirm('נותרו סעיפים לא מסומנים. לשמור בכל זאת כטופס חתום?')) return;

      const rec = {
        id: form.id,
        checked: { ...draft.checked },
        notes: draft.notes || '',
        sig: sigData,
        tech: state.activeTech,
        date: formatTodayHe(),
        savedAt: Date.now(),
      };
      let removed = false;
      const stored = await commitLocal(() => {
        if (!editor.owns(form.id) || rec.tech !== readTech() ||
            currentSignature(form, draft, state.activeTech) !== rec.sig) return false;
        const prevRecords = readForWrite('records', 'ec-preview-records', []);
        const remaining = withDraft(draftsForWrite(), form.id);
        if (!saveStore('records', [rec, ...prevRecords])) return false;
        removed = saveStore('drafts', remaining);
        return true;
      });
      if (!stored) return;
      state.savedInspections[form.id] = rec;
      if (removed) delete state.inspDrafts[form.id];
      updateAlertBellDot();
      showToast(removed ? `ביקורת ${stripHtml(form.tab)} נשמרה במכשיר בלבד` : copy.draftCleanupFailed);
      state.activeInspId = null;
      emitInspectionsSnapshot();
      renderHomeView();
      scroller.scrollTop = 0;
    }

    function printInspForm() {
      const ctx = getActiveInspContext();
      if (!ctx) return;
      const { form, draft } = ctx;
      printInspectionForm(form.id, {
        checked: draft.checked,
        notes: draft.notes,
        sig: state.activeTech === readTech() ? currentSignature(form, draft, state.activeTech) : '',
        tech: state.activeTech,
        date: formatTodayHe(),
      });
    }

    /* ============================================================
       EQUIPMENT VIEW (3-LEVEL HIERARCHY + LOCATION DETAILS)
       ============================================================ */
    function getAllEqItemsFlat() {
      const out = [];
      EQ_HIERARCHY.forEach(cat => cat.items.forEach(it => out.push({ ...it, catId: cat.id, catLabel: cat.label })));
      return out;
    }

    function getGroupLocations(grp) {
      if (grp.isBeds) {
        return FULL_BEDS.map(b => ({ name: b.dept, detail: `${b.total} יח׳${b.notes ? ' · ' + b.notes : ''}`, bedRow: b }));
      }
      const byLoc = new Map();
      FULL_INVENTORY.filter(row => row.group === (grp.inventoryGroup ?? grp.label)).forEach(r => {
        if (!byLoc.has(r.location)) byLoc.set(r.location, []);
        byLoc.get(r.location).push(r);
      });
      return [...byLoc.entries()].map(([loc, rows]) => ({
        name: loc,
        detail: rows.map(r => r.desc).join(' · '),
        invRows: rows
      }));
    }

    function openLocationDetailsSheet(grp, locObj) {
      if (locObj.bedRow) {
        const b = locObj.bedRow;
        emitSheet({
          kind: 'location',
          title: b.dept,
          subtitle: 'מיטות חשמליות ולולים',
          bedRow: {
            dept: b.dept,
            elec: b.elec,
            exam: b.exam,
            cribs: b.cribs,
            total: b.total,
            notes: b.notes || undefined,
          },
        });
        return;
      }

      const rows = locObj.invRows || [];
      const matchingSerials = FULL_SERIALS.filter(s =>
        s.location.includes(locObj.name) && (grp.id === 'autoclaves' ? s.type === 'אוטוקלב' : grp.id === 'washers' ? s.type === 'מכונת שטיפה' : grp.id === 'ultrasonic' ? s.type === 'אולטרה־סוניק' : false)
      );

      emitSheet({
        kind: 'location',
        title: locObj.name,
        subtitle: grp.label,
        serials: matchingSerials.map(s => ({
          name: s.name,
          serial: s.serial,
          hasFullCard: !!EQUIPMENT_FULL_CARDS[s.serial],
        })),
        inventory: rows.map(r => ({
          desc: r.desc,
          qty: r.qty,
          vendor: r.vendor || undefined,
          notes: r.notes || undefined,
        })),
      });
    }

    function clearEqSearch() {
      state.eqSearch = '';
    }

    function findEquipGroupById(groupId) {
      return getAllEqItemsFlat().find(g => g.id === groupId);
    }

    function getFilteredEquipLocations(grp) {
      const q = state.eqSearch.trim().toLowerCase();
      const locs = grp ? getGroupLocations(grp) : [];
      return locs.filter(l => !q || `${l.name} ${l.detail}`.toLowerCase().includes(q));
    }

    function buildEquipmentTelemetryAndCatalog() {
      const due = getDueFormIdsForCurrentMonth();
      const done = due.filter(id => !!state.savedInspections[id]).length;
      const pendingInspections = Math.max(0, due.length - done);

      const groupMeta = new Map<string, { catId: string; catLabel: string; groupId: string; groupLabel: string; formDate: string }>();
      EQ_HIERARCHY.forEach(cat => {
        cat.items.forEach(it => {
          const invKey = it.inventoryGroup ?? it.label;
          const catForms = GROUP_TO_FORM_MAP[invKey] || GROUP_TO_FORM_MAP[it.label] || {};
          let formDate = '—';
          for (const fid of Object.values(catForms)) {
            const rec = state.savedInspections[fid];
            if (rec?.date) {
              formDate = rec.date;
              break;
            }
          }
          groupMeta.set(invKey, {
            catId: cat.id,
            catLabel: cat.label,
            groupId: it.id,
            groupLabel: it.label,
            formDate,
          });
        });
      });

      const tableRows = FULL_INVENTORY.map((row, idx) => {
        const meta = groupMeta.get(row.group);
        const catId = meta?.catId ?? EQ_HIERARCHY[0]?.id ?? 'all';
        const catLabel = meta?.catLabel ?? row.domain;
        const groupId = meta?.groupId ?? '';
        const groupLabel = meta?.groupLabel ?? row.group;
        return {
          key: `${row.num}-${idx}`,
          name: row.desc,
          catId,
          catLabel,
          groupId,
          groupLabel,
          location: row.location,
          qty: row.qty,
          vendor: row.vendor || '—',
          notes: row.notes || '',
          status: 'operational' as const,
          statusLabel: 'תקין ופעיל',
          lastService: meta?.formDate ?? '—',
        };
      });

      const topCategories = EQ_HIERARCHY.map(cat => {
        const subCategories = cat.items.map(item => {
          const count = item.isBeds
            ? FULL_BEDS.length
            : FULL_INVENTORY.filter(r => r.group === (item.inventoryGroup ?? item.label)).length;
          return {
            id: item.id,
            label: item.label,
            icon: item.icon,
            count,
          };
        });
        const count = subCategories.reduce((sum, s) => sum + s.count, 0);
        return {
          id: cat.id,
          label: cat.label,
          icon: cat.icon,
          preview: cat.items.map(item => item.label).join(' · '),
          count,
          faultCount: 0,
          subCategories,
        };
      });

      const total = tableRows.length;
      const faults = 0;
      const operational = Math.max(0, total - faults);
      const operationalPct = total > 0 ? Math.round((operational / total) * 100) : 100;

      return {
        telemetry: {
          total,
          operational,
          operationalPct,
          faults,
          pendingInspections,
          faultGuideCount: FAULT_BOOK.length,
        },
        topCategories,
        tableRows,
      };
    }

    function emitEquipmentSnapshot() {
      const q = state.eqSearch.trim().toLowerCase();
      const { telemetry, topCategories, tableRows } = buildEquipmentTelemetryAndCatalog();

      if (state.selectedEquipGroup) {
        const grp = findEquipGroupById(state.selectedEquipGroup);
        const filtered = getFilteredEquipLocations(grp);
        bridge?.onEquipmentSnapshot?.({
          pageTitle: grp ? grp.label : 'ציוד',
          search: state.eqSearch,
          level: 'locations',
          selectedCatId: state.selectedTopCat || undefined,
          topCategories,
          gridItems: [],
          isFourGrid: false,
          locations: filtered.map((l, idx) => ({
            index: idx,
            name: l.name,
            detail: l.detail,
          })),
          telemetry,
          tableRows,
        });
        return;
      }

      if (q) {
        const matches = getAllEqItemsFlat().filter(it =>
          `${it.label} ${it.catLabel}`.toLowerCase().includes(q) ||
          getGroupLocations(it).some(l => `${l.name} ${l.detail}`.toLowerCase().includes(q))
        );
        bridge?.onEquipmentSnapshot?.({
          pageTitle: state.selectedTopCat
            ? (EQ_HIERARCHY.find(c => c.id === state.selectedTopCat)?.label || 'ציוד')
            : 'ציוד',
          search: state.eqSearch,
          level: 'search',
          selectedCatId: state.selectedTopCat || undefined,
          topCategories,
          gridItems: matches.map(g => ({
            id: g.id,
            label: g.label,
            icon: g.icon,
            catId: g.catId,
          })),
          isFourGrid: false,
          locations: [],
          telemetry,
          tableRows,
        });
        return;
      }

      if (state.selectedTopCat) {
        const cat = EQ_HIERARCHY.find(c => c.id === state.selectedTopCat);
        const items = cat ? cat.items : [];
        bridge?.onEquipmentSnapshot?.({
          pageTitle: cat ? cat.label : 'ציוד',
          search: state.eqSearch,
          level: 'category',
          selectedCatId: state.selectedTopCat,
          topCategories,
          gridItems: items.map(g => ({
            id: g.id,
            label: g.label,
            icon: g.icon,
          })),
          isFourGrid: items.length === 4,
          locations: [],
          telemetry,
          tableRows,
        });
        return;
      }

      bridge?.onEquipmentSnapshot?.({
        pageTitle: 'ציוד',
        search: state.eqSearch,
        level: 'top',
        topCategories,
        gridItems: [],
        isFourGrid: true,
        locations: [],
        telemetry,
        tableRows,
      });
    }

    function renderEquipmentView() {
      emitEquipmentSnapshot();
    }

    /* ============================================================
       CONTACTS VIEW (FAVORITES + DETAIL SHEET)
       ============================================================ */
    function emitTeamSnapshot() {
      const q = state.ctSearch.trim().toLowerCase();

      const filteredGroups = CONTACT_GROUPS.map(g => ({
        domain: g.domain,
        items: g.items.filter(c =>
          (!state.favOnly || state.favorites.includes(c.name + c.phone)) &&
          (!q || `${g.domain} ${c.name} ${c.role} ${c.phone}`.toLowerCase().includes(q))
        )
      })).filter(g => g.items.length > 0);

      bridge?.onTeamSnapshot?.({
        search: state.ctSearch,
        favOnly: state.favOnly,
        groups: filteredGroups.map(g => ({
          domain: g.domain,
          items: g.items.map((c, idx) => {
            const favKey = c.name + c.phone;
            const telHref = (c.phone || '').replace(/[^0-9+*]/g, '');
            const waNumber = c.waDigits || (telHref.startsWith('0') ? '972' + telHref.replace(/\D/g, '').slice(1) : telHref.replace(/\D/g, ''));
            return {
              personIdx: ALL_CONTACTS.indexOf(c),
              favKey,
              isFav: state.favorites.includes(favKey),
              name: c.name,
              phone: c.phone || '',
              email: c.email || '',
              canCall: Boolean(c.canCall),
              canWa: Boolean(c.canWa),
              canMail: Boolean(c.canMail),
              telHref,
              waNumber,
              isLast: idx === g.items.length - 1,
            };
          }),
        })),
      });
    }

    function renderTeamView() {
      emitTeamSnapshot();
    }

    async function toggleTeamFavorite(favKey, selected) {
      await commitLocal(() => {
        const favorites = new Set(loadStore('favorites', [], ['ec-preview-favorites']));
        if (selected) favorites.add(favKey);
        else favorites.delete(favKey);
        state.favorites = [...favorites];
        return saveStore('favorites', state.favorites);
      });
      emitTeamSnapshot();
    }

    function openTeamContact(personIdx) {
      const c = ALL_CONTACTS[personIdx];
      if (!c) return;
      const allPhones = [c.phone, ...(c.altPhones || [])].filter(Boolean);
      const telHref = (c.phone || '').replace(/[^0-9+*]/g, '');
      const waNumber = c.waDigits || (telHref.startsWith('0') ? '972' + telHref.replace(/\D/g, '').slice(1) : telHref.replace(/\D/g, ''));
      emitSheet({
        kind: 'contact',
        title: c.name,
        subtitle: c.role || 'פרטי איש קשר',
        phones: allPhones,
        email: c.email || undefined,
        notes: c.notes || undefined,
        canCall: Boolean(c.canCall),
        canWa: Boolean(c.canWa),
        canMail: Boolean(c.canMail),
        telHref,
        waNumber,
        contactName: c.name,
        rawPhone: c.phone || '',
      });
    }

    function jumpToContact(idx) {
      const c = ALL_CONTACTS[idx];
      if (!c) return;
      searchContactByName(c.name);
    }

    function searchContactByName(name) {
      closeSheet();
      state.favOnly = false;
      state.ctSearch = name;
      scrollPositions.team = 0;
      switchView('team');
    }

    /* ============================================================
       BOTTOM SHEETS (REACT AppSheetHost — DIALOG / BOTTOM SHEET)
       ============================================================ */
    let activeSheetPayload: SheetPayload | null = null;
    function emitSheet(payload: SheetPayload, recordHistory = true) {
      const wasOpen = activeSheetPayload !== null;
      activeSheetPayload = payload;
      if (!wasOpen && recordHistory) {
        activeHistoryOverlays++;
        pushNavState();
      }
      bridge?.onSheetChange?.(payload);
    }

    function closeSheet(fromPop = false) {
      if (activeSheetPayload === null && !bridge?.isSheetOpen?.()) return;
      displayedRecords = [];
      activeSheetPayload = null;
      bridge?.onSheetChange?.(null);
      if (!fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
        suppressPop = true;
        try { history.back(); } catch { suppressPop = false; }
      } else if (fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
      }
    }

    function openTaskSheet(taskId) {
      const task = SCHEDULE_ITEMS.find(x => x.id === taskId);
      if (!task) return;

      const specObj = SPECS_MAP[task.group] || {};
      const specText = specObj[task.freq] || Object.values(specObj)[0] || 'ביקורת תחזוקה מונעת בהתאם למפרט הצוות.';
      const assignees = ['יוסי', 'שמעון', 'חיים', 'אדיר', 'צוותי'];
      const linkedFormId = GROUP_TO_FORM_MAP[task.group]?.[task.freq] || null;
      const linkedForm = formById(linkedFormId);

      emitSheet({
        kind: 'task',
        title: task.group,
        subtitle: task.title,
        taskId: task.id,
        freq: task.freq,
        freqLabel: FREQ_LABELS[task.freq]?.label || task.title,
        monthLabel: `${MONTHS_ALL[task.month].name} · ${task.weekLabel}`,
        assignee: task.assignee || '',
        assignees,
        specText,
        linkedForm: linkedForm ? { id: linkedForm.id, tab: stripHtml(linkedForm.tab) } : undefined,
      });
    }

    function openDomainSheet(domainId) {
      const dom = EQUIPMENT_DOMAINS.find(d => d.id === domainId);
      if (!dom) return;
      emitSheet({
        kind: 'domain',
        title: dom.title,
        subtitle: `${dom.count} · מיפוי ציוד מאוחד`,
        items: dom.items.map(it => ({
          name: it.name,
          loc: it.loc,
          vendor: it.vendor,
          note: it.note,
        })),
      });
    }

    function openAlertsSheet() {
      const dueIds = getDueFormIdsForCurrentMonth();
      const pending = dueIds.filter(id => !state.savedInspections[id]).map(formById).filter(Boolean);
      const completed = dueIds.filter(id => !!state.savedInspections[id]).map(formById).filter(Boolean);

      emitSheet({
        kind: 'alerts',
        title: 'התראות ומעקב ביקורות',
        subtitle: 'מעקב מקומי בזמן אמת לפי טפסי החודש',
        monthName: MONTHS_ALL[new Date().getMonth()].name,
        pending: pending.map(f => ({ id: f.id, tab: stripHtml(f.tab), freq: f.freq })),
        completed: completed.map(f => {
          const rec = state.savedInspections[f.id];
          return { id: f.id, tab: stripHtml(f.tab), tech: rec.tech, date: rec.date };
        }),
      });
    }

    let displayedRecords = [];
    function openRecordsSheet(prefix = '') {
      const allRecs = loadStore('records', [], ['ec-preview-records']);
      const list = allRecs.filter(r => String(r.id || '').startsWith(prefix));
      displayedRecords = list;
      emitSheet({
        kind: 'records',
        title: 'היסטוריית ביקורות',
        subtitle: 'עותקים מקומיים · לחץ להדפסה או שמירת PDF',
        records: list.map((r, i) => ({
          index: i,
          title: stripHtml(formById(r.id)?.tab || r.id),
          subtitle: `${r.tech} · ${new Date(r.savedAt).toLocaleString('he-IL')}`,
        })),
      });
    }

    function printSavedRecord(idx) {
      const record = displayedRecords[idx];
      if (record) printInspectionForm(record.id, record);
    }

    function openFaultListSheet() {
      emitSheet({
        kind: 'fault-list',
        title: 'ספר תקלות',
        subtitle: `${FAULT_BOOK.length} רשומות מאומתות`,
        faults: FAULT_BOOK.map(f => ({
          id: f.id,
          machine: f.machine,
          code: f.code,
          dept: f.dept,
          symptom: f.symptom,
          solution: f.solution,
        })),
      });
    }

    function openFaultDetailSheet(fid) {
      const f = FAULT_BOOK.find(x => String(x.id) === String(fid));
      if (!f) return;
      emitSheet({
        kind: 'fault-detail',
        title: f.code ? `${f.machine} · ${f.code}` : f.machine,
        subtitle: f.dept,
        symptom: f.symptom,
        solution: f.solution || 'ממתין להשלמת הוראת טיפול בספר התקלות',
      });
    }

    function openGuidesSheet(recordHistory = true) {
      emitSheet({
        kind: 'guides',
        title: 'מדריכים',
        subtitle: 'שימוש מהיר באפליקציה',
        guides: HELP_GUIDES.map(([title, text]) => ({ title, text })),
      }, recordHistory);
    }

    function openProfileSheet() {
      emitSheet({
        kind: 'profile',
        title: 'הגדרות תצוגה וטכנאי',
        subtitle: 'MECHANIX · אלקטרו-מכניקה ברזילי',
        technicians: TECHNICIANS.map(t => ({ id: t.id, name: t.name })),
        activeTech: state.activeTech,
        theme: state.theme === 'dark' ? 'dark' : 'light',
        autoTheme: Boolean(state.autoTheme),
      });
    }

    function openEquipmentCardByBarcode(rawCode) {
      const code = String(rawCode || '').trim().replace(/[^0-9A-Za-z-]/g, '');
      const card = EQUIPMENT_FULL_CARDS[code] || (code === '14081246' ? EQUIPMENT_FULL_CARDS['17120550'] : null);
      if (!card) {
        showToast(`ברקוד "${code}" טרם הוזן לכרטיסי הציוד המלאים`);
        return false;
      }

      addRecent('card', card.serial);
      emitSheet({
        kind: 'equipment-card',
        title: card.name,
        subtitle: `${card.location} · סידורי ${card.serial}`,
        card: {
          serial: card.serial,
          name: card.name,
          type: card.type,
          vendor: card.vendor,
          location: card.location,
          volume: card.volume,
          pairedUnit: card.pairedUnit,
          notes: card.notes,
          specs: card.specs,
        },
        faults: FAULT_BOOK
          .filter(f => f.machine.includes('אוטוקלב Tuttnauer'))
          .map(f => ({ code: f.code, symptom: f.symptom, solution: f.solution })),
      });
      return true;
    }

    /* ============================================================
       BARCODE SCANNER & VOICE SEARCH
       ============================================================ */
    let scannerHistoryActive = false;

    function handleScannerClosed(fromPop = false) {
      if (!scannerHistoryActive) return;
      scannerHistoryActive = false;
      if (!fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
        suppressPop = true;
        try { history.back(); } catch { suppressPop = false; }
      } else if (fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
      }
    }

    function stopBarcodeScanner(fromPop = false) {
      const wasOpen = bridge?.isScannerOpen ? bridge.isScannerOpen() : scannerHistoryActive;
      if (!wasOpen) return;
      bridge?.setScannerOpen?.(false);
      handleScannerClosed(fromPop);
    }

    function startBarcodeScanner() {
      const isOpen = bridge?.isScannerOpen ? bridge.isScannerOpen() : scannerHistoryActive;
      if (!isOpen) {
        scannerHistoryActive = true;
        activeHistoryOverlays++;
        pushNavState();
      }
      bridge?.setScannerOpen?.(true);
    }

    /* ============================================================
       NAVIGATION, SWIPE & EVENT WIRING
       ============================================================ */
    function switchView(viewName, isBack = false) {
      scrollPositions[state.activeView] = scroller.scrollTop;
      if (!isBack && state.activeView !== viewName) {
        state.viewHistory.push(state.activeView);
        if (state.viewHistory.length > 20) state.viewHistory.shift();
        pushNavState();
      }
      state.activeView = viewName;
      $$('.view-panel').forEach(p => p.classList.toggle('active', p.id === `view-${viewName}`));
      bridge?.onViewChange?.(viewName);
      renderAll();
      scroller.scrollTop = scrollPositions[viewName] || 0;
    }

    function selectView(target) {
      if (!target) return;
      if (target === state.activeView) {
        if (target === 'inspections') state.activeInspId = null;
        if (target === 'equipment') { state.selectedTopCat = null; state.selectedEquipGroup = null; }
        scrollPositions[target] = 0;
        scroller.scrollTop = 0;
        renderAll();
        return;
      }
      switchView(target);
    }

    function goBackOneStep() {
      if (state.activeView === 'inspections' && state.activeInspId) {
        state.activeInspId = null;
        renderInspectionsView();
        scroller.scrollTop = scrollPositions.inspections || 0;
        refreshIcons();
        return;
      }
      if (state.activeView === 'equipment') {
        if (state.selectedEquipGroup) {
          state.selectedEquipGroup = null;
          clearEqSearch();
          renderEquipmentView();
          refreshIcons();
          return;
        }
        if (state.selectedTopCat) {
          state.selectedTopCat = null;
          clearEqSearch();
          renderEquipmentView();
          refreshIcons();
          return;
        }
      }
      const prev = state.viewHistory.pop();
      switchView(prev || 'home', true);
    }

    function renderAll() {
      renderTechSwitcher();
      renderHomeView();
      renderScheduleView();
      renderEquipmentView();
      renderInspectionsView();
      renderTeamView();
      refreshIcons();
    }

    function syncWorkspace(key = null) {
      const changed = name => !key || key === 'electrocore_' + name;
      const active = state.activeView === 'inspections' && state.activeInspId;
      const techChanged = changed('active_tech') && state.activeTech !== readTech();
      if (changed('theme') || changed('theme_auto')) {
        state.autoTheme = loadStore('theme_auto', true, ['ec-preview-auto']);
        applyTheme(state.autoTheme ? (systemDarkQuery.matches ? 'dark' : 'light') :
          loadStore('theme', 'light', ['mobile_v3_theme']), true, false);
      }
      if (techChanged) {
        if ($('#large-sign')) closeSheet();
        state.activeTech = readTech();
        renderTechSwitcher();
        showToast(copy.techSynced);
      }
      if (changed('favorites')) {
        state.favorites = loadStore('favorites', [], ['ec-preview-favorites']);
        if (state.activeView === 'team') renderTeamView();
      }
      if (changed('queries')) state.searchQueries = loadStore('queries', [], ['ec-preview-queries']);
      if (changed('recent')) state.recentItems = loadStore('recent', [], ['ec-preview-recent']);
      if (changed('records')) state.savedInspections = getLatestRecordsForCurrentMonth();
      if (changed('drafts') || techChanged) {
        const drafts = readDrafts();
        // Remote writes for other forms must never replace the editor's live object.
        if (active && editor.owns(active) && state.inspDrafts[active]) {
          drafts[active] = state.inspDrafts[active];
          if (techChanged) clearSignature(drafts[active]);
        }
        state.inspDrafts = drafts;
      }
      if (changed('drafts') || changed('records') || techChanged) {
        updateAlertBellDot();
        if (state.activeView === 'inspections' && (!active || !editor.owns(active) || techChanged)) {
          renderInspectionsView();
        }
      }
      if (state.activeView === 'home' && (changed('drafts') || changed('records') || changed('recent') || techChanged)) {
        renderHomeView();
      }
      if (activeSheetPayload?.kind === 'profile' && (techChanged || changed('theme') || changed('theme_auto'))) {
        openProfileSheet();
      }
      refreshIcons();
    }

    function initEvents() {
      const storageChanged = event => {
        if (event.storageArea === localStorage && (!event.key || event.key.startsWith('electrocore_'))) {
          syncWorkspace(event.key);
        }
      };
      const suspend = () => editor.select(null);
      const resume = event => {
        if (event.persisted) syncWorkspace();
      };
      window.addEventListener('storage', storageChanged);
      window.addEventListener('pagehide', suspend);
      window.addEventListener('pageshow', resume);
      cleanups.push(() => {
        window.removeEventListener('storage', storageChanged);
        window.removeEventListener('pagehide', suspend);
        window.removeEventListener('pageshow', resume);
      });
      // Header, theme toggle, profile, alerts, search, scanner trigger, and voice search are rendered by React AppHeader.

      // Sheet close controls are handled by React AppSheetHost (Dialog/Sheet).

      // Primary navigation is mounted via React AppNav and calls selectView()

      // Back buttons, Inspections, Equipment, Contacts, Header, and Navigation are all managed by React components.

      // Keyboard & hardware back button
      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          if (bridge?.isScannerOpen?.()) stopBarcodeScanner();
          else if (bridge?.isSheetOpen?.()) closeSheet();
        }
      };

      document.addEventListener('keydown', onKeyDown);
      let lastHash = window.location.hash;
      const onPopState = () => {
        if (window.location.hash !== lastHash) {
          lastHash = window.location.hash;
          if (bridge?.isScannerOpen?.()) stopBarcodeScanner(true);
          closeSheet(true);
          openLinkedView();
          return;
        }
        if (suppressPop) {
          suppressPop = false;
          return;
        }
        if (bridge?.isScannerOpen?.()) stopBarcodeScanner(true);
        else if (bridge?.isSheetOpen?.()) closeSheet(true);
        else goBackOneStep();
    };
    window.addEventListener('popstate', onPopState);
    cleanups.push(() => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    });
    }

    // Header, global search, and navigation are rendered declaratively by React (no DOM reparenting).

    // Handle PWA shortcuts and saved links in both new and existing windows.
    function openLinkedView() {
      const [route, query] = window.location.hash.replace(/^#\/?/, '').split('?');
      const params = new URLSearchParams(query);
      const search = params.get('q') || '';
      if (route === 'inspection') {
        const id = params.get('tpl');
        state.activeInspId = id && formById(id) ? id : null;
        switchView('inspections', true);
      } else if (route === 'maintenance') {
        switchView('schedule', true);
      } else if (route === 'equipment' || route === 'contacts') {
        const equipment = route === 'equipment';
        if (equipment) {
          state.selectedTopCat = null;
          state.selectedEquipGroup = null;
        }
        state[equipment ? 'eqSearch' : 'ctSearch'] = search;
        switchView(equipment ? 'equipment' : 'team', true);
      } else {
        switchView('home', true);
        if (route === 'guides') {
          if (search) {
            $('#global-search').value = search;
            handleSearch(search);
          } else openGuidesSheet(false);
        }
      }
    }

    // Boot
    if (state.autoTheme) applyTheme(systemDarkQuery.matches ? 'dark' : 'light', true, false);
    else applyTheme(state.theme, true, false);

    initEvents();
    openLinkedView();

    // Dismiss splash smoothly
    const splashTimer = setTimeout(() => {
    const sp = $('#ec-splash');
      if (sp) {
        sp.classList.add('is-hidden');
        setTimeout(() => { if (sp.parentNode) sp.style.display = 'none'; }, 400);
      }
    }, 520);

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  function toggleVoiceSearch(onTranscript) {
    if (!SpeechRec) {
      showToast('זיהוי קולי נתמך בדפדפן Chrome בנייד');
      return;
    }
    if (activeRec) { activeRec.stop(); return; }
    const rec = new SpeechRec();
    rec.lang = 'he-IL';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    activeRec = rec;
    bridge?.onVoiceStateChange?.(true);
    showToast('מאזין לחיפוש קולי...');
    rec.onresult = ev => {
      const transcript = ev.results[0][0].transcript;
      onTranscript?.(transcript);
    };
    rec.onerror = () => showToast('לא זוהה קול, נסה שוב');
    rec.onend = () => { activeRec = null; bridge?.onVoiceStateChange?.(false); };
    try { rec.start(); } catch { activeRec = null; bridge?.onVoiceStateChange?.(false); }
  }

  bridge?.onReady?.({
    selectView,
    goBackOneStep,
    openEquipmentCardByBarcode,
    onScannerClosed: () => handleScannerClosed(false),
    toggleTheme: () => applyTheme(state.theme === 'light' ? 'dark' : 'light', false, true, true),
    openProfileSheet,
    openAlertsSheet,
    openBarcodeScanner: startBarcodeScanner,
    toggleVoiceSearch,
    search: computeSearchResults,
    saveSearchQuery: (q) => {
      const trimmed = String(q || '').trim();
      if (!trimmed) return;
      void commitLocal(() => {
        const previous = loadStore('queries', [], ['ec-preview-queries']);
        state.searchQueries = [trimmed, ...previous.filter(x => x !== trimmed)].slice(0, 3);
        const ok = saveStore('queries', state.searchQueries);
        if (ok) emitHomeSnapshot();
        return ok;
      });
    },
    clearSearchQueries: () => {
      state.searchQueries = [];
      void commitLocal(() => saveStore('queries', []));
      emitHomeSnapshot();
    },
    selectHomeWeek: (week) => {
      homeSelectedWeek = week;
      emitHomeSnapshot();
    },
    jumpToCurrentMonthSchedule,
    openNewInspection,
    openInspectionForm,
    setInspSearch: (q) => {
      state.inspSearch = q;
      emitInspectionsSnapshot();
    },
    setInspFreqFilter: (freq) => {
      state.inspFreqFilter = freq;
      emitInspectionsSnapshot();
    },
    toggleInspCheck,
    addInspItemNote,
    setInspNotes,
    signInspDraft,
    clearInspSignature,
    openLargeSignatureSheet,
    saveInspForm,
    printInspForm,
    setEqSearch: (q) => {
      state.eqSearch = q;
      emitEquipmentSnapshot();
    },
    openEqTopCat: (catId) => {
      pushNavState();
      state.selectedTopCat = catId;
      state.eqSearch = '';
      emitEquipmentSnapshot();
    },
    openEqGroup: (groupId, catId) => {
      pushNavState();
      if (catId) state.selectedTopCat = catId;
      state.selectedEquipGroup = groupId;
      state.eqSearch = '';
      emitEquipmentSnapshot();
    },
    openEqLocation: (index) => {
      const grp = findEquipGroupById(state.selectedEquipGroup);
      if (!grp) return;
      const locs = getFilteredEquipLocations(grp);
      const loc = locs[index];
      if (loc) openLocationDetailsSheet(grp, loc);
    },
    toggleTeamFavOnly: () => {
      state.favOnly = !state.favOnly;
      emitTeamSnapshot();
    },
    setTeamSearch: (q) => {
      state.ctSearch = q;
      emitTeamSnapshot();
    },
    toggleTeamFavorite,
    openTeamContact,
    openFaultListSheet,
    openFaultDetailSheet,
    openGuidesSheet,
    openRecordsSheet,
    openTaskSheet,
    openDomainSheet,
    jumpToContact,
    closeSheet,
    applyLargeSignature: (dataUrl) => {
      const form = formById(state.activeInspId);
      if (!form) return;
      const draft = state.inspDrafts[form.id];
      signDraft(form, draft, state.activeTech, dataUrl);
      closeSheet();
      renderInspectionsView();
      $('#sig-expand-btn')?.focus({ preventScroll: true });
      persistDraft(form, draft);
      refreshIcons();
    },
    notifyEmptySignature: () => showToast('יש לצייר חתימה לפני האישור'),
    setTaskAssignee: (taskId, assignee) => {
      const task = SCHEDULE_ITEMS.find(x => x.id === taskId);
      if (!task) return;
      task.assignee = assignee;
      renderScheduleView();
      openTaskSheet(task.id);
      showToast(`המשימה שויכה אל: ${task.assignee}`);
    },
    printSavedRecord,
    searchContactByName,
    setActiveTechnician,
    enableAutoTheme,
    mountPwaSettings: (container) => pwa.addSettings(container),
    copySerial: (serial) => {
      navigator.clipboard?.writeText(serial)
        .then(() => showToast('המספר הועתק'))
        .catch(() => showToast('העתקה אינה זמינה'));
    },
    notifyContactAction: (action, name, val) => showToast(`${action}: ${name} (${val})`),
  });

  return () => {
    clearTimeout(splashTimer);
    if (themeSwitchTimer) clearTimeout(themeSwitchTimer);
    document.documentElement.classList.remove('theme-switching');
    systemDarkQuery.removeEventListener('change', onSystemThemeChange);
    try { stopBarcodeScanner(true); } catch { /* ignored */ }
    try { if (activeRec) activeRec.stop(); } catch { /* ignored */ }
    for (const fn of cleanups) {
      try { fn(); } catch { /* ignored */ }
    }
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mobile-theme');
  };
}
