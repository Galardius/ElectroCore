// @ts-nocheck
import { mountPwa } from '../pwa/install';
import { workspace as copy } from '../content/ui.he.json';
import { MOBILE_DATA } from './mobileData';
import { clearDraftSignatures, clearSignature, currentSignature, signDraft } from './draftSignature';
import { createEditor, withDraft, writeWorkspace } from './workspaceSync';
import { renderMobileIcons } from './mobileIcons';

const FREQ_LABELS = {
  m: { label: 'חודשי', cls: 'm' },
  q: { label: 'תלת־חודשי', cls: 'q' },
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

export function mountMobileApp(root: HTMLElement): () => void {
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
  const refreshIcons = () => renderMobileIcons(root);
  let activeRec: { stop: () => void } | null = null;
  let applySavedQuery = (_idx: number) => {};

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

    let toastTimer = null;
    function showToast(msg) {
      const el = $('#app-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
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
      const due = getDueFormIdsForCurrentMonth();
      const pending = due.filter(id => !state.savedInspections[id]);
      const dot = $('#alerts-dot');
      if (dot) dot.style.display = pending.length > 0 ? 'block' : 'none';
    }

    function qualifyInlineCode(code) {
    let out = code;
    for (const fn of ["startBarcodeScanner","openNewInspection","printSavedRecord","openEquipmentCardByBarcode","openInspectionForm","openFaultDetailSheet","openFaultListSheet","openRecordsSheet","openTaskSheet","openDomainSheet","openGuidesSheet","jumpToContact","jumpToCurrentMonthSchedule","searchContactByName","applySavedQuery","renderFaultRowsHtml","setActiveTechnician","applyTheme","enableAutoTheme","closeSheet","showToast","refreshIcons"]) {
      out = out.replace(new RegExp(`(?<![a-zA-Z0-9_.])(${fn})\\(`, "g"), "window.__ecMob.$1(");
    }
    return out;
  }

  function escBidi(raw) {
    const str = String(raw ?? '');
    const re = /[A-Za-z][A-Za-z0-9._/+:#–-]*(?:[ \t]+(?:[–—-][ \t]+)?(?:[A-Za-z0-9][A-Za-z0-9._/+:#–-]*|\([A-Za-z0-9._/+:#–-]+\)))*|[*+#]?\d+(?:[/:.,–-]\d+)*/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) out += esc(str.slice(last, m.index));
      const token = m[0];
      const isCode = /^[A-Z0-9*+#._:/\s–—-]+$/.test(token) && (/\d/.test(token) || /[A-Z]{2,}-[A-Z0-9]+/.test(token));
      const cls = isCode ? 'ltr-val font-mono tabular' : 'ltr-val';
      out += `<span class="${cls}">${esc(token)}</span>`;
      last = re.lastIndex;
    }
    if (last < str.length) out += esc(str.slice(last));
    return out;
  }

  function makeEntryRow(title, sub, iconName, onClickCode, extraClass = '') {
    onClickCode = qualifyInlineCode(onClickCode);
      return `
        <button type="button" class="entry-row ${extraClass}" onclick="${onClickCode}">
          <span class="entry-icon"><i data-lucide="${iconName}" style="width:18px;height:18px"></i></span>
          <span class="entry-text">
            <span class="entry-title">${escBidi(title)}</span>
            ${sub ? `<span class="entry-sub">${escBidi(sub)}</span>` : ''}
          </span>
          <i data-lucide="chevron-left" class="entry-chev" style="width:18px;height:18px"></i>
        </button>
      `;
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
      const themeBtn = $('#btn-theme-toggle');
      if (themeBtn) {
        const isDark = state.theme === 'dark';
        themeBtn.setAttribute('aria-pressed', String(isDark));
        themeBtn.setAttribute('aria-label', isDark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה');
        themeBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}" style="width:18px;height:18px"></i>`;
      }
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', state.theme === 'dark' ? '#191a1d' : '#e7edf3');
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
      const techObj = TECHNICIANS.find(t => t.id === state.activeTech) || TECHNICIANS[0];
      $('#home-greeting').textContent = `שלום, ${techObj.name}`;
      const avatarBtn = $('#home-avatar');
      if (avatarBtn) {
        avatarBtn.setAttribute('aria-label', `הגדרות תצוגה וטכנאי (${techObj.name})`);
        avatarBtn.setAttribute('title', `טכנאי פעיל: ${techObj.name}`);
        if (!avatarBtn.querySelector('[data-lucide="user"], svg.lucide-user')) {
          avatarBtn.innerHTML = '<i data-lucide="user" style="width:18px;height:18px"></i>';
        }
      }
    }

    /* ============================================================
       HOME DASHBOARD RENDERER
       ============================================================ */
    let homeSelectedWeek = Math.min(4, Math.ceil(new Date().getDate() / 7));

    function renderHomeWeekDetail(month: number) {
      const wrap = $('#home-week-detail');
      if (!wrap) return;
      const now = new Date();
      const currWeek = Math.min(4, Math.ceil(now.getDate() / 7));
      const weekTasks = SCHEDULE_ITEMS.filter(x => x.month === month && x.weeks.includes(homeSelectedWeek));
      const isNow = month === now.getMonth() && homeSelectedWeek === currWeek;

      wrap.innerHTML = `
        <div class="home-section-head">
          <h2 class="section-title">טיפולי שבוע ${escBidi(homeSelectedWeek)} · ${MONTHS_ALL[month].name}${isNow ? ' <span class="home-now-tag">השבוע</span>' : ''}</h2>
          <button type="button" class="home-link-btn" onclick="window.__ecMob.jumpToCurrentMonthSchedule()">
            ללוח המלא <i data-lucide="arrow-left" style="width:16px;height:16px"></i>
          </button>
        </div>
        <div class="home-week-tasks">
          ${weekTasks.length ? weekTasks.map(it => {
            const fq = FREQ_LABELS[it.freq] || { label: 'תחזוקה', cls: 'm' };
            return `
              <button type="button" class="home-week-task-row" data-home-task="${it.id}">
                <span class="home-task-text">
                  <span class="home-task-head-line">
                    <span class="home-task-title">${escBidi(SHORT_GROUP_LABEL[it.group] || it.group)}</span>
                    <span class="home-task-badge chip-${it.freq}">${esc(fq.label)}</span>
                  </span>
                  <span class="home-task-sub">${escBidi(it.title)}${it.assignee ? ` · ${escBidi(it.assignee)}` : ''}</span>
                </span>
                <i data-lucide="chevron-left" class="entry-chev" style="width:18px;height:18px"></i>
              </button>
            `;
          }).join('') : `<div class="home-week-empty">אין טיפולים מתוכננים לשבוע זה</div>`}
        </div>
      `;

      wrap.querySelectorAll('[data-home-task]').forEach(btn => {
        btn.addEventListener('click', () => openTaskSheet((btn as HTMLElement).dataset.homeTask));
      });
      refreshIcons();
    }

    function renderHomeView() {
      const now = new Date();
      const monthIdx = now.getMonth();
      const dateStr = now.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#home-date').innerHTML = escBidi(dateStr);
      updateAlertBellDot();

      const due = getDueFormIdsForCurrentMonth();
      const done = due.filter(id => !!state.savedInspections[id]).length;
      const pct = due.length ? Math.round((done / due.length) * 100) : 0;

      const activeDrafts = Object.entries(state.inspDrafts)
        .filter(([id, d]) => d && d.time && formById(id))
        .sort((a, b) => b[1].time - a[1].time);

      const recentRows = state.recentItems.map(({ kind, id }) => {
        if (kind === 'card') {
          const card = EQUIPMENT_FULL_CARDS[id];
          if (!card) return '';
          return makeEntryRow(card.name, `${card.location} · כרטיס ציוד`, 'cpu', `openEquipmentCardByBarcode('${id}')`);
        }
        const form = formById(id);
        if (!form) return '';
        return makeEntryRow(stripHtml(form.tab), `${form.freq} · טופס ביקורת`, 'clipboard-check', `openInspectionForm('${id}')`);
      }).filter(Boolean);

      const quickItems = [
        ['qa-3', 'book-open-text', 'ספר תקלות', `${FAULT_BOOK.length} פתרונות`, 'openFaultListSheet()'],
        ['qa-4', 'book-marked', 'מדריכים', `${HELP_GUIDES.length} מדריכי עבודה`, 'openGuidesSheet()'],
        ['qa-1', 'scan-barcode', 'סריקת ציוד', 'ברקוד או חיפוש', 'startBarcodeScanner()'],
        ['qa-2', 'clipboard-pen', 'ביקורת חדשה', `${MASTER_FORMS.length} טפסי ביקורת`, 'openNewInspection()']
      ];

      $('#home-main-content').innerHTML = `
        ${activeDrafts.map(([id, d]) => {
          const f = formById(id);
          const checkedCount = Object.values(d.checked || {}).filter(Boolean).length;
          return makeEntryRow(
            stripHtml(f.tab),
            `המשך טיוטה · ${checkedCount} מתוך ${f.items.length}`,
            'circle-play',
            `openInspectionForm('${id}')`,
            'standalone draft-highlight'
          );
        }).join('')}

        <div class="home-overview">
        <button type="button" class="hero-banner" onclick="window.__ecMob.jumpToCurrentMonthSchedule()">
          <span class="hero-eyebrow"><span class="hero-eyebrow-dot"></span>${MONTHS_ALL[monthIdx].name} ${escBidi(now.getFullYear())}</span>
          <strong class="hero-title">ביקורות החודש</strong>
          <span class="hero-count">${escBidi(done)} מתוך ${escBidi(due.length)} טפסים נחתמו במכשיר</span>
          <span class="hero-progress" aria-hidden="true"><span style="width:${pct}%"></span></span>
          <span class="hero-cta">ללוח הטיפולים <i data-lucide="arrow-left" style="width:16px;height:16px"></i></span>
          <svg viewBox="0 0 160 145" fill="none" aria-hidden="true">
            <defs>
              <pattern id="ec-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" stroke="currentColor" stroke-opacity=".08"/></pattern>
              <radialGradient id="ec-mask-grad" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="white" stop-opacity="1"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
              <mask id="ec-grid-mask"><rect width="160" height="145" fill="url(#ec-mask-grad)"/></mask>
              <linearGradient id="ec-led" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--accent-cyan)"/><stop offset="1" stop-color="var(--accent-blue)"/></linearGradient>
              <linearGradient id="ec-plate" x1="0" y1="0" x2="1" y2="1"><stop stop-color="currentColor" stop-opacity=".12"/><stop offset="1" stop-color="currentColor" stop-opacity=".03"/></linearGradient>
            </defs>
            <rect width="160" height="145" fill="url(#ec-grid)" mask="url(#ec-grid-mask)"/>
            <circle cx="80" cy="72" r="58" stroke="url(#ec-led)" stroke-opacity=".28" stroke-width="0.9" stroke-dasharray="3 6"/>
            <path d="M18 44h24l8-8h18M14 96h30l10 10h24" stroke="url(#ec-led)" stroke-opacity=".42" stroke-width="1"/>
            <circle cx="18" cy="44" r="2" fill="var(--accent)" opacity=".8"/>
            <circle cx="14" cy="96" r="2" fill="var(--accent-blue)" opacity=".8"/>
            <g transform="rotate(-8 78 73)">
              <rect x="38" y="22" width="76" height="96" rx="10" fill="url(#ec-plate)" stroke="url(#ec-led)" stroke-opacity=".6" stroke-width="1"/>
              <rect x="47" y="34" width="58" height="72" rx="6" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="1"/>
              <rect x="57" y="15" width="38" height="14" rx="4" fill="currentColor" fill-opacity=".09" stroke="var(--accent)" stroke-opacity=".68" stroke-width="1"/>
              <path d="M55 51l3 3 6-7M55 71l3 3 6-7M55 91l3 3 6-7" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M71 51h24M71 71h24M71 91h24" stroke="currentColor" stroke-opacity=".34" stroke-width="2" stroke-linecap="round"/>
            </g>
            <circle cx="114" cy="100" r="19" fill="var(--eh-surface-elevated)" stroke="url(#ec-led)" stroke-width="1.25"/>
            <path d="M105 100l6 6 12-12" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <div class="home-shortcuts">
        <h2 class="section-title">פעולות מהירות</h2>
        <div class="quick-grid">
          ${quickItems.map(([cls, ic, label, sub, fn]) => `
            <button type="button" class="quick-btn ${cls}" onclick="${qualifyInlineCode(fn)}">
              <span class="quick-icon"><i data-lucide="${ic}" style="width:22px;height:22px"></i></span>
              <span class="quick-text">
                <span class="quick-label">${label}</span>
                <span class="quick-sub">${escBidi(sub)}</span>
              </span>
            </button>
          `).join('')}
        </div>
        </div>
        </div>

        <section class="home-schedule">
          <h2 class="section-title">${copy.monthOverview} · ${MONTHS_ALL[monthIdx].name}</h2>
          <div id="home-weeks"></div>
        </section>

        <div class="home-lower-grid">
          <section id="home-week-detail" class="home-week-detail"></section>
          <section class="home-recent-col">
            <h2 class="section-title">${recentRows.length ? 'נפתחו לאחרונה' : 'גישה ישירה'}</h2>
            <div class="entries-card">
              ${recentRows.length ? recentRows.join('') : (
                makeEntryRow('אוטוקלב Tuttnauer מס׳ 11', 'אספקה סטרילית · סידורי 17120550', 'cpu', "openEquipmentCardByBarcode('17120550')") +
                makeEntryRow('טפסים חתומים', 'היסטוריה שמורה במכשיר זה', 'file-clock', 'openRecordsSheet()')
              )}
            </div>
          </section>
        </div>
      `;
      const weeksEl = $('#home-weeks');
      renderWeeks(weeksEl, monthIdx, false);
      if (weeksEl) {
        weeksEl.querySelectorAll('.m-week-row').forEach((row, idx) => {
          const wNum = idx + 1;
          row.classList.toggle('is-selected', wNum === homeSelectedWeek);
          row.querySelector('.m-week-label').setAttribute('aria-pressed', String(wNum === homeSelectedWeek));
          row.addEventListener('click', (ev) => {
            if ((ev.target as HTMLElement).closest('[data-open-task]')) return;
            homeSelectedWeek = wNum;
            weeksEl.querySelectorAll('.m-week-row').forEach((r, i) => {
              r.classList.toggle('is-selected', i + 1 === homeSelectedWeek);
              r.querySelector('.m-week-label').setAttribute('aria-pressed', String(i + 1 === homeSelectedWeek));
            });
            renderHomeWeekDetail(monthIdx);
          });
        });
      }
      renderHomeWeekDetail(monthIdx);
    }

    /* ============================================================
       UNIFIED GLOBAL SEARCH (ACCURATE COUNT & GROUPED RESULTS)
       ============================================================ */
    function handleSearch(query) {
      state.searchQuery = String(query || '').trim();
      const clearBtn = $('#search-clear');
      const resWrap = $('#search-results-wrap');
      const mainHome = $('#home-main-content');

      clearBtn.classList.toggle('visible', state.searchQuery.length > 0);
      if (!state.searchQuery) {
        resWrap.style.display = 'none';
        mainHome.style.display = 'block';
        return;
      }

      const qRaw = state.searchQuery.toLowerCase();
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

      const totalCount =
        matchedCards.length +
        matchedForms.length +
        matchedFaults.length +
        matchedContacts.length +
        matchedTasks.length +
        Math.min(matchedEquip.length, 6) +
        matchedGuides.length;

      mainHome.style.display = 'none';
      resWrap.style.display = 'block';

      if (totalCount === 0) {
        resWrap.innerHTML = `<div class="empty-state">לא נמצאו תוצאות עבור "${esc(state.searchQuery)}"</div>`;
        return;
      }

      const rows = [];
      matchedCards.forEach(c => rows.push(makeEntryRow(c.name, `${c.location} · סידורי ${c.serial} · כרטיס מלא`, 'cpu', `openEquipmentCardByBarcode('${c.serial}')`)));
      matchedForms.forEach(f => rows.push(makeEntryRow(stripHtml(f.tab), `${f.freq} · טופס ביקורת`, 'clipboard-check', `openInspectionForm('${f.id}')`)));
      matchedFaults.slice(0, 6).forEach(f => rows.push(makeEntryRow(f.code ? `${f.machine} · ${f.code}` : f.machine, `${f.symptom} · ספר תקלות`, 'wrench', `openFaultDetailSheet(${f.id})`)));
      matchedContacts.forEach(c => {
        const idx = ALL_CONTACTS.indexOf(c);
        rows.push(makeEntryRow(c.name, c.phone || c.role || 'איש קשר', 'phone', `jumpToContact(${idx})`));
      });
      matchedTasks.forEach(t => rows.push(makeEntryRow(t.group, `${t.title} · ${MONTHS_ALL[t.month].name} (${t.weekLabel})`, 'calendar-days', `openTaskSheet('${t.id}')`)));
      matchedEquip.slice(0, 6).forEach(eq => rows.push(makeEntryRow(eq.name, `${eq.loc} · ${eq.domainTitle}`, 'layers-3', `openDomainSheet('${eq.domainId}')`)));
      matchedGuides.forEach(g => rows.push(makeEntryRow(g[0], 'מדריך שימוש', 'book-marked', 'openGuidesSheet()')));

      resWrap.innerHTML = `
        <h2 class="section-title" style="margin-top:4px">תוצאות חיפוש (${rows.length})</h2>
        <div class="entries-card">${rows.join('')}</div>
      `;
      refreshIcons();
    }

    /* ============================================================
       SCHEDULE VIEW RENDERER
       ============================================================ */
    function isTaskVisible(x) {
      const matchFreq = state.schedFreqFilter === 'all' || x.freq === state.schedFreqFilter;
      const sq = state.schedSearch.trim().toLowerCase();
      const matchText = !sq || `${x.group} ${SHORT_GROUP_LABEL[x.group] || ''} ${x.title}`.toLowerCase().includes(sq);
      return matchFreq && matchText;
    }

    function renderFilterStrip() {
      const strip = $('#rhythm-filter-strip');
      if (!strip) return;
      const codes = [
        { id: 'm', label: 'חודשי' },
        { id: 'q', label: 'תלת־חודשי' },
        { id: 'y', label: 'שנתי' },
        { id: 'x', label: 'חיצוני' }
      ];
      strip.innerHTML = codes.map(c => {
        const active = state.schedFreqFilter === c.id;
        const dimmed = state.schedFreqFilter !== 'all' && !active;
        return `
          <button type="button" class="rf-pill ${active ? 'active' : ''} ${dimmed ? 'dimmed' : ''}" data-rf="${c.id}">
            <span class="freq-dot dot-${c.id}"></span>
            <span>${c.label}</span>
          </button>
        `;
      }).join('');

      strip.querySelectorAll('[data-rf]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.schedFreqFilter = state.schedFreqFilter === btn.dataset.rf ? 'all' : btn.dataset.rf;
          renderScheduleView();
          refreshIcons();
        });
      });
    }

    function renderScheduleView() {
      $$('#sched-ym-toggle [data-ym]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.ym === state.schedBy);
        btn.setAttribute('aria-pressed', String(btn.dataset.ym === state.schedBy));
      });

      const stepperEl = $('#sched-month-stepper');
      const annualCard = $('#mw-annual-card');
      const monthlyCard = $('#mw-monthly-card');
      const now = new Date();
      const currMonth = now.getMonth();

      renderFilterStrip();

      if (state.schedBy === 'annual') {
        stepperEl.style.display = 'none';
        annualCard.style.display = 'block';
        monthlyCard.style.display = 'none';

        const bodyEl = $('#mw-body');
        bodyEl.innerHTML = MONTHS_ALL.map((mObj, mIdx) => {
          const isCurrent = mIdx === currMonth;
          const weekCells = [1, 2, 3, 4].map(w => {
            const wTasks = SCHEDULE_ITEMS.filter(x => x.month === mIdx && x.weeks.includes(w) && isTaskVisible(x));
            if (!wTasks.length) return `<div class="mw-cell"><span class="mw-empty-dash">·</span></div>`;
            return `
              <div class="mw-cell">
                ${wTasks.map(it => `
                  <button type="button" class="mw-chip chip-${it.freq}" data-open-task="${it.id}" title="${esc(it.group)} · ${esc(it.title)}">
                    ${escBidi(SHORT_GROUP_LABEL[it.group] || it.group)}
                  </button>
                `).join('')}
              </div>
            `;
          }).join('');

          return `
            <div class="mw-row ${isCurrent ? 'current-month' : ''}">
              <button type="button" class="mw-month-btn" data-open-month="${mIdx}">${mObj.name}</button>
              ${weekCells}
            </div>
          `;
        }).join('');

        bodyEl.querySelectorAll('[data-open-month]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.schedMonth = Number(btn.dataset.openMonth);
            state.schedBy = 'monthly';
            renderScheduleView();
            refreshIcons();
          });
        });
        bodyEl.querySelectorAll('[data-open-task]').forEach(btn => {
          btn.addEventListener('click', () => openTaskSheet(btn.dataset.openTask));
        });
        return;
      }

      annualCard.style.display = 'none';
      monthlyCard.style.display = 'block';
      stepperEl.style.display = 'block';

      const mName = MONTHS_ALL[state.schedMonth].name;
      stepperEl.innerHTML = `
        <div class="flat-month-stepper">
          <button type="button" class="flat-month-btn" id="mw-prev-m" aria-label="חודש קודם">
            <i data-lucide="chevron-right" style="width:18px;height:18px"></i>
          </button>
          <span class="flat-month-label">${mName} ${now.getFullYear()}</span>
          <button type="button" class="flat-month-btn" id="mw-next-m" aria-label="חודש הבא">
            <i data-lucide="chevron-left" style="width:18px;height:18px"></i>
          </button>
        </div>
        <div class="month-pager-dots">
          ${MONTHS_ALL.map((m, idx) => `
            <button type="button" class="mp-dot ${idx === state.schedMonth ? 'active' : ''}" data-pick-month="${idx}" title="${idx + 1} · ${m.name}" aria-label="${idx + 1} · ${m.name}" aria-pressed="${idx === state.schedMonth}"><span class="mp-num" aria-hidden="true">${idx + 1}</span><span class="mp-short" aria-hidden="true">${m.short}</span></button>
          `).join('')}
        </div>
      `;

      stepperEl.querySelectorAll('[data-pick-month]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.schedMonth = Number(btn.dataset.pickMonth);
          renderScheduleView();
          refreshIcons();
          stepperEl.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
        });
      });
      $('#mw-prev-m').addEventListener('click', () => {
        state.schedMonth = (state.schedMonth + 11) % 12;
        renderScheduleView();
        refreshIcons();
      });
      $('#mw-next-m').addEventListener('click', () => {
        state.schedMonth = (state.schedMonth + 1) % 12;
        renderScheduleView();
        refreshIcons();
      });

      const mBody = $('#mw-monthly-body');
      renderWeeks(mBody, state.schedMonth, true);
    }

    function renderWeeks(container, month, filtered) {
      const now = new Date();
      const currMonth = now.getMonth();
      const currWeek = Math.min(4, Math.ceil(now.getDate() / 7));
      container.innerHTML = [1, 2, 3, 4].map(w => {
        const wTasks = SCHEDULE_ITEMS.filter(x => x.month === month && x.weeks.includes(w) && (!filtered || isTaskVisible(x)));
        const isNowWeek = month === currMonth && w === currWeek;
        const itemsHtml = wTasks.length
          ? wTasks.map(it => `
              <button type="button" class="m-treat-chip chip-${it.freq}" data-open-task="${it.id}" title="${esc(it.group)} · ${esc(it.title)}">
                ${escBidi(SHORT_GROUP_LABEL[it.group] || it.group)}
              </button>
            `).join('')
          : `<span class="m-week-empty">${filtered && (state.schedSearch || state.schedFreqFilter !== 'all') ? 'אין תוצאות התואמות לסינון' : 'אין טיפולים מתוכננים'}</span>`;

        return `
          <div class="m-week-row ${isNowWeek ? 'mw-current-week' : ''}">
            ${filtered ? '<div class="m-week-label">' : '<button type="button" class="m-week-label" aria-controls="home-week-detail">'}
              <strong>שבוע ${w}</strong>
              <span>${wTasks.length ? `${wTasks.length} טיפולים` : 'פנוי'}</span>
              ${isNowWeek ? '<span class="mw-now-pill">השבוע</span>' : ''}
            ${filtered ? '</div>' : '</button>'}
            <div class="m-week-items">${itemsHtml}</div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-open-task]').forEach(btn => {
        btn.addEventListener('click', () => openTaskSheet(btn.dataset.openTask));
      });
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

    function initSignaturePad(canvas, existingDataUrl) {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const padHeight = canvas.clientHeight || 116;
      canvas.width = Math.max(260, rect.width) * dpr;
      canvas.height = padHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f1d2c';

      const hint = canvas.parentElement ? canvas.parentElement.querySelector('.sig-hint') : null;
      let drawing = false;
      let hasInk = false;
      let pendingImage = null;
      let lastPoint;

      if (existingDataUrl) {
        const img = new Image();
        pendingImage = img;
        img.onload = () => {
          if (pendingImage !== img) return;
          pendingImage = null;
          const fit = Math.min(rect.width / img.width, padHeight / img.height);
          ctx.drawImage(img, (rect.width - img.width * fit) / 2, 0, img.width * fit, img.height * fit);
          hasInk = true;
          if (hint) hint.style.display = 'none';
        };
        img.src = existingDataUrl;
      }

      const getPos = e => {
        const r = canvas.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return {
          x: (pt.clientX - r.left) * canvas.width / (r.width * dpr),
          y: (pt.clientY - r.top) * canvas.height / (r.height * dpr),
        };
      };

      const start = e => {
        e.preventDefault();
        drawing = true;
        const p = getPos(e);
        lastPoint = p;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      };
      const move = e => {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        if (p.x === lastPoint.x && p.y === lastPoint.y) return;
        lastPoint = p;
        hasInk = true;
        if (hint) hint.style.display = 'none';
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };
      const end = () => {
        if (!drawing) return;
        drawing = false;
        if (hasInk) canvas.dispatchEvent(new Event('ink'));
      };

      canvas.addEventListener('mousedown', start);
      canvas.addEventListener('mousemove', move);
      canvas.addEventListener('mouseup', end);
      canvas.addEventListener('mouseleave', end);
      canvas.addEventListener('touchstart', start, { passive: false });
      canvas.addEventListener('touchmove', move, { passive: false });
      canvas.addEventListener('touchend', end);

      return {
        hasInk: () => hasInk,
        toDataURL: () => (hasInk ? canvas.toDataURL('image/png') : ''),
        clear: () => {
          pendingImage = null;
          drawing = false;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          hasInk = false;
          if (hint) hint.style.display = 'flex';
        }
      };
    }

    function openLargeSignatureSheet() {
      const form = formById(state.activeInspId);
      if (!form) return;
      const draft = state.inspDrafts[form.id];
      openSheet(
        'חתימה מוגדלת',
        'חתמו בנוחות ולאחר מכן לחצו על אישור חתימה',
        `<canvas id="large-sign" class="sig-canvas large"></canvas>
         <div style="display:flex;gap:8px">
           <button type="button" class="insp-save-btn" id="apply-large-sign" style="flex:1">אישור חתימה</button>
           <button type="button" class="insp-print-btn" id="clear-large-sign">נקה</button>
         </div>`
      );
      const canvas = $('#large-sign');
      const pad = initSignaturePad(canvas, draft?.sig || '');
      $('#clear-large-sign').addEventListener('click', () => pad.clear());
      $('#apply-large-sign').addEventListener('click', () => {
        if (!pad.hasInk()) {
          showToast('יש לצייר חתימה לפני האישור');
          return;
        }
        signDraft(form, draft, state.activeTech, pad.toDataURL());
        closeSheet();
        renderInspectionsView();
        $('#sig-expand-btn')?.focus({ preventScroll: true });
        persistDraft(form, draft);
        refreshIcons();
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
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #111;padding-bottom:8px;">
          <div>
            <div style="font-size:18px;font-weight:800;">מרכז רפואי ברזילי — אלקטרו-מכניקה</div>
            <div style="font-size:14px;font-weight:600;margin-top:2px;">${stripHtml(form.title)}</div>
          </div>
          <div style="border:1.5px solid #111;padding:4px 10px;border-radius:6px;font-weight:700;">${esc(form.freq)}</div>
        </div>
        ${form.params && form.params.length ? `<div style="margin-top:10px;padding:8px;border:1px solid #999;font-size:11px;"><strong>קריטריוני בדיקה:</strong> ${form.params.map(esc).join(' · ')}</div>` : ''}
        <table>
          <thead><tr><th style="width:32px">#</th><th>פריט / מיקום</th><th style="width:65px">בוצע</th></tr></thead>
          <tbody>
            ${items.map((it, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${it}</td>
                <td style="text-align:center;font-weight:700;">${saved.checked && saved.checked[i] ? '✓' : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="print-notes" style="margin-top:12px;border:1px solid #999;padding:8px;min-height:48px;">
          <strong>הערות:</strong> ${esc(saved.notes || '—')}
        </div>
        <div class="print-signoff" style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px;">
          <div><strong>שם טכנאי:</strong> ${esc(saved.tech || state.activeTech)} &nbsp;&nbsp; <strong>תאריך:</strong> ${esc(saved.date || formatTodayHe())}</div>
          <div>${saved.sig ? `<img src="${esc(saved.sig)}" style="height:46px;border-bottom:1px solid #111;" alt="חתימה">` : 'חתימה: ________________'}</div>
        </div>
      `;
      showToast('מוכן להדפסה / שמירה כ-PDF');
      setTimeout(() => window.print(), 180);
    }

    function renderInspectionsView() {
      const listStage = $('#insp-list-stage');
      const execStage = $('#insp-exec-stage');
      const titleEl = $('#insp-header-title');
      const summaryEl = $('#insp-status-summary');
      const progTrack = $('#insp-progress-track');
      const draftBar = $('#insp-draft-bar');
      if (!listStage || !execStage) return;
      editor.select(state.activeView === 'inspections' ? state.activeInspId : null);

      const dueIds = getDueFormIdsForCurrentMonth();
      const pendingCount = dueIds.filter(id => !state.savedInspections[id]).length;
      const currMonthName = MONTHS_ALL[new Date().getMonth()].name;
      updateAlertBellDot();

      if (state.activeInspId && state.activeView === 'inspections') {
        const form = formById(state.activeInspId);
        if (!form) {
          state.activeInspId = null;
        } else {
          listStage.hidden = true;
          execStage.style.display = 'block';
          progTrack.style.display = 'block';
          draftBar.style.display = 'flex';
          titleEl.textContent = stripHtml(form.tab || form.title);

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
          $('#draft-state').setAttribute('role', 'status');
          $('#draft-state').textContent = writable ? (draft.time ? copy.draftSaved : 'טופס חדש') :
            (editor.failed ? copy.draftUnavailable : copy.draftBusy);
          $('#btn-next-unchecked').hidden = !writable;

          execStage.innerHTML = `
            ${savedRec ? `
              <div class="insp-signed-banner">
                <i data-lucide="circle-check" style="width:16px;height:16px;flex-shrink:0"></i>
                <span>עותק קודם נשמר במכשיר ע״י ${esc(savedRec.tech)} (${esc(savedRec.date)})</span>
              </div>
            ` : ''}
            <div class="insp-exec-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <div style="font-size:15px;font-weight:800;color:var(--text);">${escBidi(stripHtml(form.title))}</div>
                <span class="insp-freq-outline ${freqClassForHebrew(form.freq)}">${esc(form.freq)}</span>
              </div>

              ${form.params && form.params.length ? `
                <div class="insp-params-box">
                  <strong>דגשי בדיקה משותפים</strong>
                  ${form.params.map(escBidi).join(' · ')}
                </div>
              ` : ''}

              <div class="checklist-grid" id="insp-checklist-items">
                ${items.map((item, idx) => `
                  <div class="check-row-wrap">
                    <div class="check-item ${draft.checked[idx] ? 'done' : ''}" data-ichk="${idx}" tabindex="0" role="checkbox" aria-checked="${!!draft.checked[idx]}">
                      <span class="check-box">${draft.checked[idx] ? '✓' : ''}</span>
                      <span>${escBidi(stripHtml(item))}</span>
                    </div>
                    <button type="button" class="item-note-btn" data-item-note="${idx + 1}" aria-label="הוסף הערה לסעיף ${idx + 1}">
                      <i data-lucide="message-square-plus" style="width:18px;height:18px"></i>
                    </button>
                  </div>
                `).join('')}
              </div>

              <div style="margin-top:14px;">
                <div class="sheet-block-title"><label for="insp-notes-input">הערות טכנאי</label></div>
                <textarea class="insp-notes-area" id="insp-notes-input" placeholder="פירוט חריגים, תיקונים או דגשים...">${esc(draft.notes)}</textarea>
              </div>

              <div style="margin-top:14px;">
                <div class="sheet-block-title">
                  <span>חתימת טכנאי</span>
                  <span class="sig-header-actions">
                    <button type="button" class="action-chip-btn" id="sig-expand-btn">הגדלה</button>
                    <button type="button" class="text-link-btn" id="sig-clear-btn">נקה חתימה</button>
                  </span>
                </div>
                <div class="sig-wrap">
                  <canvas class="sig-canvas" id="insp-sig-canvas"></canvas>
                  <div class="sig-hint">חתום כאן באצבע או בעכבר</div>
                </div>
                <div class="sig-footer-meta">
                  <span>טכנאי: <strong>${esc(state.activeTech)}</strong></span>
                  <span class="ltr">${formatTodayHe()}</span>
                </div>
              </div>

              <div class="insp-actions-bar">
                <button type="button" class="insp-save-btn" id="insp-save-btn">
                  <i data-lucide="save" style="width:18px;height:18px"></i>
                  <span>חתימה ושמירה</span>
                </button>
                <button type="button" class="insp-print-btn" id="insp-print-btn">
                  <i data-lucide="printer" style="width:16px;height:16px"></i>
                  <span>הדפסה</span>
                </button>
              </div>
            </div>
          `;

          const sigCanvas = $('#insp-sig-canvas');
          const sigPad = initSignaturePad(sigCanvas, draft.sig);
          if (!writable) {
            execStage.querySelectorAll('button, textarea').forEach(el => { el.disabled = true; });
            execStage.querySelectorAll('[data-ichk]').forEach(el => {
              el.tabIndex = -1;
              el.setAttribute('aria-disabled', 'true');
            });
            sigCanvas.inert = true;
            updateInspProgressBar();
            return;
          }
          const saveEdit = () => {
            if (draft.sig && !currentSignature(form, draft, state.activeTech)) {
              sigPad.clear();
              clearSignature(draft);
              showToast(copy.signatureExpired);
            }
            persistDraft(form, draft);
          };

          execStage.querySelectorAll('[data-ichk]').forEach(row => {
            const toggle = () => {
              const idx = Number(row.dataset.ichk);
              draft.checked[idx] = !draft.checked[idx];
              row.classList.toggle('done', !!draft.checked[idx]);
              row.setAttribute('aria-checked', String(!!draft.checked[idx]));
              row.querySelector('.check-box').textContent = draft.checked[idx] ? '✓' : '';
              saveEdit();
            };
            row.addEventListener('click', toggle);
            row.addEventListener('keydown', e => {
              if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
            });
          });

          execStage.querySelectorAll('[data-item-note]').forEach(btn => {
            btn.addEventListener('click', () => {
              const num = btn.dataset.itemNote;
              const field = $('#insp-notes-input');
              field.value += (field.value ? '\n' : '') + `סעיף ${num} — `;
              draft.notes = field.value;
              saveEdit();
              field.focus();
              field.scrollIntoView({ block: 'center', behavior: 'smooth' });
            });
          });

          const notesEl = $('#insp-notes-input');
          notesEl.addEventListener('input', () => {
            draft.notes = notesEl.value;
            saveEdit();
          });

          sigCanvas.addEventListener('ink', () => {
            signDraft(form, draft, state.activeTech, sigPad.toDataURL());
            persistDraft(form, draft);
          });

          $('#sig-expand-btn').addEventListener('click', openLargeSignatureSheet);
          $('#sig-clear-btn').addEventListener('click', () => {
            sigPad.clear();
            clearSignature(draft);
            persistDraft(form, draft);
          });

          $('#btn-next-unchecked').onclick = () => {
            const nextEl = execStage.querySelector('.check-item:not(.done)') || sigCanvas;
            nextEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
          };

          $('#insp-save-btn').addEventListener('click', async () => {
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
              savedAt: Date.now()
            };
            execStage.inert = true;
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
            execStage.inert = false;
            if (!stored) return;
            state.savedInspections[form.id] = rec;
            if (removed) delete state.inspDrafts[form.id];
            updateAlertBellDot();
            showToast(removed ? `ביקורת ${stripHtml(form.tab)} נשמרה במכשיר בלבד` : copy.draftCleanupFailed);
            state.activeInspId = null;
            renderInspectionsView();
            renderHomeView();
            scroller.scrollTop = 0;
            refreshIcons();
          });

          $('#insp-print-btn').addEventListener('click', () => {
            printInspectionForm(form.id, {
              checked: draft.checked,
              notes: draft.notes,
              sig: state.activeTech === readTech() ? currentSignature(form, draft, state.activeTech) : '',
              tech: state.activeTech,
              date: formatTodayHe()
            });
          });

          updateInspProgressBar();
          return;
        }
      }

      // List Stage
      listStage.hidden = false;
      execStage.style.display = 'none';
      progTrack.style.display = 'none';
      draftBar.style.display = 'none';
      titleEl.textContent = 'ביקורות';
      summaryEl.textContent = pendingCount > 0
        ? `${pendingCount} ממתינות לחודש ${currMonthName}`
        : `כל ביקורות ${currMonthName} הושלמו`;

      const q = state.inspSearch.trim().toLowerCase();
      const filtered = MASTER_FORMS.filter(f => {
        const matchFreq =
          state.inspFreqFilter === 'all' ||
          f.freq === state.inspFreqFilter ||
          (state.inspFreqFilter === 'שנתי' && f.freq.includes('שנתי'));
        const txt = `${stripHtml(f.tab)} ${stripHtml(f.title)} ${f.freq}`.toLowerCase();
        return matchFreq && (!q || txt.includes(q));
      });

      const wrap = $('#insp-forms-wrap');
      if (!filtered.length) {
        wrap.innerHTML = `<div class="empty-state">לא נמצאו טפסי ביקורת עבור "${esc(state.inspSearch)}"</div>`;
        return;
      }

      wrap.innerHTML = `
        <div class="insp-list-card">
          ${filtered.map(f => {
            const isSigned = !!state.savedInspections[f.id];
            const hasDraft = !!(state.inspDrafts[f.id] && state.inspDrafts[f.id].time);
            return `
              <button type="button" class="insp-row" data-open-insp="${f.id}">
                <span class="insp-row-title">${escBidi(stripHtml(f.tab || f.title))}</span>
                <span class="insp-row-meta">
                  ${hasDraft ? '<span class="pill pill-neutral">טיוטה</span>' : ''}
                  <span class="insp-freq-outline ${freqClassForHebrew(f.freq)}">${esc(f.freq)}</span>
                  <span class="insp-done-dot ${isSigned ? 'signed' : ''}" title="${isSigned ? 'בוצע ונשמר במכשיר' : 'ממתין לביצוע'}"></span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      wrap.querySelectorAll('[data-open-insp]').forEach(btn => {
        btn.addEventListener('click', () => openInspectionForm(btn.dataset.openInsp));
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
        openSheet(
          b.dept,
          'מיטות חשמליות ולולים',
          `<div class="sheet-block">
            <div class="eq-card-kv">
              <div class="eq-kv-row"><span class="eq-kv-lbl">מיטות חשמליות</span><span class="eq-kv-val ltr">${b.elec}</span></div>
              <div class="eq-kv-row"><span class="eq-kv-lbl">מיטות בדיקה</span><span class="eq-kv-val ltr">${b.exam}</span></div>
              <div class="eq-kv-row"><span class="eq-kv-lbl">לולים חשמליים</span><span class="eq-kv-val ltr">${b.cribs}</span></div>
              <div class="eq-kv-row"><span class="eq-kv-lbl">סה״כ במחלקה</span><span class="eq-kv-val ltr">${b.total}</span></div>
            </div>
          </div>
          ${b.notes ? `<div class="sheet-block"><div class="sheet-block-title"><span>הערות</span></div><p>${escBidi(b.notes)}</p></div>` : ''}`
        );
        return;
      }

      const rows = locObj.invRows || [];
      const matchingSerials = FULL_SERIALS.filter(s =>
        s.location.includes(locObj.name) && (grp.id === 'autoclaves' ? s.type === 'אוטוקלב' : grp.id === 'washers' ? s.type === 'מכונת שטיפה' : grp.id === 'ultrasonic' ? s.type === 'אולטרה־סוניק' : false)
      );

      const serialsHtml = matchingSerials.length ? `
        <div class="sheet-block">
          <div class="sheet-block-title"><span>מספרים סידוריים</span></div>
          <div class="eq-card-kv">
            ${matchingSerials.map(s => {
              const hasFull = !!EQUIPMENT_FULL_CARDS[s.serial];
              return `
                <div class="eq-kv-row">
                  <span class="eq-kv-lbl">${escBidi(s.name)}</span>
                  <span class="eq-kv-val ltr">
                    ${hasFull
                      ? `<button type="button" class="text-link-btn ltr" onclick="window.__ecMob.openEquipmentCardByBarcode('${s.serial}')">${esc(s.serial)} ↗</button>`
                      : esc(s.serial)}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : '';

      const blocksHtml = rows.map(r => `
        <div class="sheet-block">
          <div style="font-size:14.5px;font-weight:700;margin-bottom:4px">${escBidi(r.desc)}</div>
          <div style="font-size:12.5px;color:var(--text-secondary)">כמות: <span class="ltr">${r.qty}</span>${r.vendor ? ` · ספק: ${escBidi(r.vendor)}` : ''}</div>
          ${r.notes ? `<p style="margin-top:6px;font-size:12.5px;color:var(--text-muted)">${escBidi(r.notes)}</p>` : ''}
        </div>
      `).join('');

      openSheet(locObj.name, grp.label, serialsHtml + blocksHtml);
    }

    function clearEqSearch() {
      state.eqSearch = '';
      const inp = $('#eq-search-input');
      if (inp) inp.value = '';
      $('#eq-search-clear')?.classList.remove('visible');
    }

    function renderEquipmentView() {
      const wrap = $('#eq-content-wrap');
      const titleEl = $('#eq-page-title');
      const q = state.eqSearch.trim().toLowerCase();

      if (state.selectedEquipGroup) {
        const grp = getAllEqItemsFlat().find(g => g.id === state.selectedEquipGroup);
        titleEl.textContent = grp ? grp.label : 'ציוד';
        const locs = grp ? getGroupLocations(grp) : [];
        const filtered = locs.filter(l => !q || `${l.name} ${l.detail}`.toLowerCase().includes(q));

        wrap.innerHTML = filtered.length
          ? `<div class="eq-list-card">${filtered.map((l, idx) => `
              <button type="button" class="loc-row" data-loc-idx="${idx}">
                <span>${escBidi(l.name)}</span>
                <i data-lucide="chevron-left" style="width:16px;height:16px;color:var(--text-muted);flex-shrink:0"></i>
              </button>
            `).join('')}</div>`
          : `<div class="empty-state">לא נמצאו מיקומים עבור "${esc(state.eqSearch)}"</div>`;

        wrap.querySelectorAll('[data-loc-idx]').forEach(btn => {
          btn.addEventListener('click', () => openLocationDetailsSheet(grp, filtered[Number(btn.dataset.locIdx)]));
        });
        return;
      }

      if (q) {
        const matches = getAllEqItemsFlat().filter(it =>
          `${it.label} ${it.catLabel}`.toLowerCase().includes(q) ||
          getGroupLocations(it).some(l => `${l.name} ${l.detail}`.toLowerCase().includes(q))
        );
        titleEl.textContent = state.selectedTopCat
          ? (EQ_HIERARCHY.find(c => c.id === state.selectedTopCat)?.label || 'ציוד')
          : 'ציוד';

        if (!matches.length) {
          wrap.innerHTML = `<div class="empty-state">לא נמצא ציוד או מיקום עבור "${esc(state.eqSearch)}"</div>`;
          return;
        }
        wrap.innerHTML = `
          <div class="eq12-grid">
            ${matches.map(g => `
              <button type="button" class="eq12-card" data-open-eqitem="${g.id}" data-eq-cat="${g.catId}">
                <span class="eq12-icon">
                  <i data-lucide="${g.icon}" style="width:22px;height:22px"></i>
                </span>
                <strong>${esc(g.label)}</strong>
              </button>
            `).join('')}
          </div>
        `;
        wrap.querySelectorAll('[data-open-eqitem]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushNavState();
            state.selectedTopCat = btn.dataset.eqCat;
            state.selectedEquipGroup = btn.dataset.openEqitem;
            clearEqSearch();
            renderEquipmentView();
            refreshIcons();
          });
        });
        return;
      }

      if (state.selectedTopCat) {
        const cat = EQ_HIERARCHY.find(c => c.id === state.selectedTopCat);
        titleEl.textContent = cat ? cat.label : 'ציוד';
        const isFour = cat && cat.items.length === 4;
        wrap.innerHTML = `
          <div class="${isFour ? 'eq4-grid' : 'eq12-grid'}">
            ${cat.items.map(g => `
              <button type="button" class="${isFour ? 'eq4-card' : 'eq12-card'}" data-open-eqitem="${g.id}">
                <span class="${isFour ? 'eq4-icon' : 'eq12-icon'}">
                  <i data-lucide="${g.icon}" style="width:${isFour ? 26 : 22}px;height:${isFour ? 26 : 22}px"></i>
                </span>
                <strong>${esc(g.label)}</strong>
              </button>
            `).join('')}
          </div>
        `;
        wrap.querySelectorAll('[data-open-eqitem]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushNavState();
            state.selectedEquipGroup = btn.dataset.openEqitem;
            clearEqSearch();
            renderEquipmentView();
            refreshIcons();
          });
        });
        return;
      }

      titleEl.textContent = 'ציוד';
      wrap.innerHTML = `
        <div class="eq4-grid">
          ${EQ_HIERARCHY.map(cat => `
            <button type="button" class="eq4-card" data-open-topcat="${cat.id}">
              <span class="eq4-icon">
                <i data-lucide="${cat.icon}" style="width:26px;height:26px"></i>
              </span>
              <strong>${escBidi(cat.label)}</strong>
              <span class="eq-preview" aria-hidden="true">${cat.items.map(item => escBidi(item.label)).join(' · ')}</span>
            </button>
          `).join('')}
        </div>
      `;
      wrap.querySelectorAll('[data-open-topcat]').forEach(btn => {
        btn.addEventListener('click', () => {
          pushNavState();
          state.selectedTopCat = btn.dataset.openTopcat;
          clearEqSearch();
          renderEquipmentView();
          refreshIcons();
        });
      });
    }

    /* ============================================================
       CONTACTS VIEW (FAVORITES + DETAIL SHEET)
       ============================================================ */
    function renderTeamView() {
      const wrap = $('#contacts-grouped-wrap');
      const favBtn = $('#btn-fav-filter');
      if (favBtn) favBtn.setAttribute('aria-pressed', String(state.favOnly));
      const q = state.ctSearch.trim().toLowerCase();

      const filteredGroups = CONTACT_GROUPS.map(g => ({
        domain: g.domain,
        items: g.items.filter(c =>
          (!state.favOnly || state.favorites.includes(c.name + c.phone)) &&
          (!q || `${g.domain} ${c.name} ${c.role} ${c.phone}`.toLowerCase().includes(q))
        )
      })).filter(g => g.items.length > 0);

      if (!filteredGroups.length) {
        wrap.innerHTML = `<div class="empty-state">${state.favOnly && !q ? 'טרם סומנו אנשי קשר כמועדפים' : `לא נמצאו אנשי קשר עבור "${esc(state.ctSearch)}"`}</div>`;
        return;
      }

      wrap.innerHTML = `
        <div class="contacts-list-card">
          ${filteredGroups.map((g, gi) => `
            <div class="contact-group">
            ${gi > 0 ? '<div class="contacts-group-divider"></div>' : ''}
            <div class="contacts-group-head">${esc(g.domain)}<span class="contact-count">${g.items.length}</span></div>
            ${g.items.map((c, idx) => {
              const isLast = idx === g.items.length - 1;
              const favKey = c.name + c.phone;
              const isFav = state.favorites.includes(favKey);
              const personIdx = ALL_CONTACTS.indexOf(c);
              const telHrefVal = (c.phone || '').replace(/[^0-9+*]/g, '');
              const waNumber = c.waDigits || (telHrefVal.startsWith('0') ? '972' + telHrefVal.replace(/\D/g, '').slice(1) : telHrefVal.replace(/\D/g, ''));
              const actionsHtml = (c.canCall || c.canWa || c.canMail) ? `
                <div class="ct-actions">
                  ${c.canCall ? `<a class="ct-icon-btn act-call" href="tel:${telHrefVal}" data-act="חיוג" data-name="${esc(c.name)}" data-val="${esc(c.phone)}" aria-label="חיוג אל ${esc(c.name)}"><i data-lucide="phone" style="width:18px;height:18px"></i></a>` : ''}
                  ${c.canWa ? `<a class="ct-icon-btn act-wa" href="https://wa.me/${waNumber}" target="_blank" rel="noopener noreferrer" data-act="וואטסאפ" data-name="${esc(c.name)}" data-val="${esc(c.phone)}" aria-label="וואטסאפ אל ${esc(c.name)}"><i data-lucide="message-circle" style="width:18px;height:18px"></i></a>` : ''}
                  ${c.canMail ? `<a class="ct-icon-btn act-mail" href="mailto:${esc(c.email || '')}" data-act="אימייל" data-name="${esc(c.name)}" data-val="${esc(c.email || '')}" aria-label="אימייל אל ${esc(c.name)}"><i data-lucide="mail" style="width:18px;height:18px"></i></a>` : ''}
                </div>
              ` : '';

              return `
                <div class="ct-row ${isLast ? 'last-in-group' : ''}">
                  <button type="button" class="star-btn" aria-label="מועדף" aria-pressed="${isFav}" data-fav-key="${esc(favKey)}">
                    <i data-lucide="star" style="width:18px;height:18px"></i>
                  </button>
                  <div class="ct-main">
                    <button type="button" class="ct-name-btn" data-person-idx="${personIdx}">${escBidi(c.name)}</button>
                    ${c.phone ? `<span class="ct-phone-txt">${esc(c.phone)}</span>` : ''}
                  </div>
                  ${actionsHtml}
                </div>
              `;
            }).join('')}
            </div>
          `).join('')}
        </div>
      `;

      wrap.querySelectorAll('[data-fav-key]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const k = btn.dataset.favKey;
          const selected = btn.getAttribute('aria-pressed') !== 'true';
          await commitLocal(() => {
            const favorites = new Set(loadStore('favorites', [], ['ec-preview-favorites']));
            if (selected) favorites.add(k);
            else favorites.delete(k);
            state.favorites = [...favorites];
            return saveStore('favorites', state.favorites);
          });
          renderTeamView();
          refreshIcons();
        });
      });

      wrap.querySelectorAll('[data-person-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = ALL_CONTACTS[Number(btn.dataset.personIdx)];
          if (!c) return;
          const allPhones = [c.phone, ...(c.altPhones || [])].filter(Boolean);
          const phoneLines = allPhones.map(p => `<div class="ltr" style="font-size:15px;font-weight:700"><a href="tel:${p.replace(/[^0-9+*]/g, '')}" style="color:inherit;text-decoration:none">${esc(p)}</a></div>`).join('');
          const emailLine = c.email ? `<div class="ltr" style="font-size:13.5px;color:var(--text-secondary);margin-top:4px">${esc(c.email)}</div>` : '';
          const notesLine = c.notes ? `<p class="ct-notes-text">${escBidi(c.notes)}</p>` : '';
          const metaLines = phoneLines + emailLine + notesLine;
          const actionsEl = btn.parentElement.querySelector('.ct-actions');
          openSheet(
            c.name,
            c.role || 'פרטי איש קשר',
            `${metaLines ? `<div class="sheet-block">${metaLines}</div>` : '<div class="sheet-block"><p>אין פרטי התקשרות מוזנים במערכת</p></div>'}
             ${actionsEl ? `<div style="display:flex;gap:8px">${actionsEl.outerHTML}</div>` : ''}`
          );
        });
      });

      wrap.querySelectorAll('[data-act]').forEach(link => {
        link.addEventListener('click', () => {
          showToast(`${link.dataset.act}: ${link.dataset.name} (${link.dataset.val})`);
        });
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
      const inp = $('#ct-search-input');
      if (inp) inp.value = name;
      $('#ct-search-clear')?.classList.toggle('visible', !!name);
      scrollPositions.team = 0;
      switchView('team');
    }

    /* ============================================================
       BOTTOM SHEETS (TASKS, ALERTS, RECORDS, FAULTS, GUIDES, PROFILE)
       ============================================================ */
    let sheetTrigger = null;
    function openSheet(title, subtitle, bodyHtml, recordHistory = true) {
      const sheet = $('#bottom-sheet');
      const wasOpen = sheet.classList.contains('open');
      if (!wasOpen) {
        sheetTrigger = document.activeElement;
        $$('.app-scroll, .home-top-bar, .bottom-nav').forEach(el => { el.inert = true; });
      }
      if (!wasOpen && recordHistory) {
        activeHistoryOverlays++;
        pushNavState();
      }
      $('#sheet-title').innerHTML = escBidi(title);
      $('#sheet-subtitle').innerHTML = subtitle ? escBidi(subtitle) : '';
      const body = $('#sheet-body');
      body.innerHTML = bodyHtml;
      body.scrollTop = 0;
      $('#sheet-backdrop').classList.add('open');
      sheet.classList.add('open');
      $('#sheet-close').focus({ preventScroll: true });
      refreshIcons();
    }

    function closeSheet(fromPop = false) {
      const sheet = $('#bottom-sheet');
      if (!sheet.classList.contains('open')) return;
      displayedRecords = [];
      $('#sheet-backdrop').classList.remove('open');
      sheet.classList.remove('open');
      $$('.app-scroll, .home-top-bar, .bottom-nav').forEach(el => { el.inert = false; });
      if (sheetTrigger?.isConnected) sheetTrigger.focus({ preventScroll: true });
      sheetTrigger = null;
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

      const bodyHtml = `
        ${linkedForm ? `<div class="entries-card">${makeEntryRow('פתיחת טופס ביקורת', stripHtml(linkedForm.tab), 'clipboard-list', `closeSheet();openInspectionForm('${linkedForm.id}')`)}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          <span class="pill pill-${task.freq}">${esc(FREQ_LABELS[task.freq]?.label || task.title)}</span>
          <span class="pill pill-neutral">${MONTHS_ALL[task.month].name} · ${task.weekLabel}</span>
        </div>

        <div class="sheet-block">
          <div class="sheet-block-title"><span>שיוך משימה לתכנון הצוות</span></div>
          <div class="assign-row" id="sheet-assign-row">
            ${assignees.map(a => `
              <button type="button" class="assign-btn ${task.assignee === a ? 'active' : ''}" data-set-assignee="${a}">${a}</button>
            `).join('')}
          </div>
        </div>

        <div class="sheet-block">
          <div class="sheet-block-title"><span>תיאור ומפרט מתוכנן</span></div>
          <p>${escBidi(specText)}</p>
        </div>
      `;

      openSheet(task.group, task.title, bodyHtml);
      $$('#sheet-assign-row [data-set-assignee]').forEach(btn => {
        btn.addEventListener('click', () => {
          task.assignee = btn.dataset.setAssignee;
          renderScheduleView();
          openTaskSheet(task.id);
          showToast(`המשימה שויכה אל: ${task.assignee}`);
        });
      });
    }

    function openDomainSheet(domainId) {
      const dom = EQUIPMENT_DOMAINS.find(d => d.id === domainId);
      if (!dom) return;
      const bodyHtml = dom.items.map(it => `
        <div class="sheet-block">
          <div style="font-size:14.5px;font-weight:700;margin-bottom:4px">${escBidi(it.name)}</div>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:4px">מיקום: ${escBidi(it.loc)} · ספק: ${escBidi(it.vendor)}</div>
          <p style="font-size:12.5px;color:var(--text-muted)">${escBidi(it.note)}</p>
        </div>
      `).join('');
      openSheet(dom.title, `${dom.count} · מיפוי ציוד מאוחד`, bodyHtml);
    }

    function openAlertsSheet() {
      const dueIds = getDueFormIdsForCurrentMonth();
      const pending = dueIds.filter(id => !state.savedInspections[id]).map(formById).filter(Boolean);
      const completed = dueIds.filter(id => !!state.savedInspections[id]).map(formById).filter(Boolean);

      let bodyHtml = '';
      if (pending.length) {
        bodyHtml += `<div style="font-size:12px;font-weight:800;color:var(--primary)">ממתינות לביצוע (${pending.length})</div>`;
        bodyHtml += `<div class="entries-card">${pending.map(f =>
          makeEntryRow(stripHtml(f.tab), `${f.freq} · לחץ לביצוע וחתימה`, 'clipboard-list', `closeSheet();openInspectionForm('${f.id}')`)
        ).join('')}</div>`;
      }
      if (completed.length) {
        bodyHtml += `<div style="font-size:var(--text-2xs);font-weight:var(--fw-bold);color:var(--accent-text);margin-top:6px">נחתמו ונשמרו במכשיר (${completed.length})</div>`;
        bodyHtml += `<div class="entries-card">${completed.map(f => {
          const rec = state.savedInspections[f.id];
          return makeEntryRow(stripHtml(f.tab), `נחתם ע״י ${rec.tech} · ${rec.date}`, 'circle-check', `closeSheet();openInspectionForm('${f.id}')`);
        }).join('')}</div>`;
      }
      if (!bodyHtml) {
        bodyHtml = `<div class="empty-state">אין ביקורות ממתינות לחודש ${MONTHS_ALL[new Date().getMonth()].name}</div>`;
      }

      openSheet('התראות ומעקב ביקורות', 'מעקב מקומי בזמן אמת לפי טפסי החודש', bodyHtml);
    }

    let displayedRecords = [];
    function openRecordsSheet(prefix = '') {
      const allRecs = loadStore('records', [], ['ec-preview-records']);
      const list = allRecs.filter(r => String(r.id || '').startsWith(prefix));
      displayedRecords = list;
      const bodyHtml = list.length
        ? `<div class="entries-card">${list.map((r, i) =>
            makeEntryRow(
              stripHtml(formById(r.id)?.tab || r.id),
              `${r.tech} · ${new Date(r.savedAt).toLocaleString('he-IL')}`,
              'printer',
              `printSavedRecord(${i})`
            )
          ).join('')}</div>`
        : `<div class="empty-state">אין טפסים חתומים שמורים במכשיר</div>`;
      openSheet('היסטוריית ביקורות', 'עותקים מקומיים · לחץ להדפסה או שמירת PDF', bodyHtml);
    }

    function printSavedRecord(idx) {
      const record = displayedRecords[idx];
      if (record) printInspectionForm(record.id, record);
    }

    function renderFaultRowsHtml(q) {
      const matched = FAULT_BOOK.filter(f =>
        [f.machine, f.symptom, f.code, f.dept, f.solution].join(' ').toLowerCase().includes(q)
      );
      if (!matched.length) return `<div class="empty-state">אין תוצאות בספר התקלות</div>`;
      return `<div class="entries-card">${matched.map(f =>
        makeEntryRow([f.machine, f.code].filter(Boolean).join(' · '), f.symptom, 'wrench', `openFaultDetailSheet(${f.id})`)
      ).join('')}</div>`;
    }

    function openFaultListSheet() {
      openSheet(
        'ספר תקלות',
        `${FAULT_BOOK.length} רשומות מאומתות`,
        `<input class="sheet-filter-input" type="text" placeholder="חיפוש לפי קוד, תסמין או מכשיר..." aria-label="סינון ספר תקלות" oninput="window.__ecMob.getEl('faults-sheet-list').innerHTML=window.__ecMob.renderFaultRowsHtml(this.value.trim().toLowerCase());window.__ecMob.refreshIcons()">
         <div id="faults-sheet-list">${renderFaultRowsHtml('')}</div>`
      );
    }

    function openFaultDetailSheet(fid) {
      const f = FAULT_BOOK.find(x => String(x.id) === String(fid));
      if (!f) return;
      openSheet(
        f.code ? `${f.machine} · ${f.code}` : f.machine,
        f.dept,
        `<div class="sheet-block"><div class="sheet-block-title"><span>תסמין / תיאור תקלה</span></div><p>${escBidi(f.symptom)}</p></div>
         <div class="sheet-block"><div class="sheet-block-title"><span>אופן טיפול ופתרון</span></div><p>${escBidi(f.solution || 'ממתין להשלמת הוראת טיפול בספר התקלות')}</p></div>
         <button type="button" class="action-chip-btn full-width" onclick="window.__ecMob.openFaultListSheet()">חזרה לספר התקלות</button>`
      );
    }

    function openGuidesSheet(recordHistory = true) {
      openSheet(
        'מדריכים',
        'שימוש מהיר באפליקציה',
        HELP_GUIDES.map(([title, txt]) => `
          <details class="sheet-block">
            <summary>${escBidi(title)}</summary>
            <p>${escBidi(txt)}</p>
          </details>
        `).join('') +
        `<div class="entries-card">${makeEntryRow('מפרט אוטוקלב 11', 'צפייה בכרטיס הציוד המלא', 'book-open-text', "openEquipmentCardByBarcode('17120550')")}</div>`,
        recordHistory
      );
    }

    function openProfileSheet() {
      const techsHtml = TECHNICIANS.map(t => `
        <button type="button" class="profile-tech-btn ${state.activeTech === t.id ? 'active' : ''}" onclick="window.__ecMob.setActiveTechnician('${t.id}');window.__ecMob.closeSheet()">${t.name}</button>
      `).join('');
      const nextThemeLabel = state.theme === 'light' ? 'מעבר למצב כהה (גרפיט)' : 'מעבר למצב בהיר';

      openSheet(
        'הגדרות תצוגה וטכנאי',
        'MECHANIX · אלקטרו-מכניקה ברזילי',
        `<div class="sheet-block">
           <div class="sheet-block-title"><span>בחירת טכנאי פעיל (מקומי במכשיר)</span></div>
           <div class="profile-tech-grid">${techsHtml}</div>
         </div>
         <button type="button" class="profile-theme-btn" onclick="window.__ecMob.applyTheme(window.__ecMob.getTheme() === 'light' ? 'dark' : 'light', false, true, true);window.__ecMob.closeSheet()">
           <i data-lucide="${state.theme === 'light' ? 'moon' : 'sun'}" style="width:18px;height:18px"></i>
           <span>${nextThemeLabel}</span>
         </button>
         <button type="button" class="profile-theme-btn" onclick="window.__ecMob.enableAutoTheme();window.__ecMob.closeSheet()">
           <i data-lucide="smartphone" style="width:18px;height:18px"></i>
           <span>התאמה אוטומטית למכשיר ${state.autoTheme ? '(פעיל)' : ''}</span>
         </button>`
      );
      pwa.addSettings($('#sheet-body'));
    }

    function openEquipmentCardByBarcode(rawCode) {
      const code = String(rawCode || '').trim().replace(/[^0-9A-Za-z-]/g, '');
      const card = EQUIPMENT_FULL_CARDS[code] || (code === '14081246' ? EQUIPMENT_FULL_CARDS['17120550'] : null);
      if (!card) {
        showToast(`ברקוד "${code}" טרם הוזן לכרטיסי הציוד המלאים`);
        return false;
      }

      addRecent('card', card.serial);
      const extrasHtml = `
        <div class="entries-card">
          ${makeEntryRow('העתקת מספר סידורי', card.serial, 'copy', `navigator.clipboard?.writeText('${card.serial}').then(()=>showToast('המספר הועתק')).catch(()=>showToast('העתקה אינה זמינה'))`)}
          ${makeEntryRow('ביקורת חודשית', 'טופס אוטוקלבים', 'clipboard-check', "closeSheet();openInspectionForm('autoclave-m')")}
          ${makeEntryRow('היסטוריית טפסים', 'כל האוטוקלבים', 'file-clock', "openRecordsSheet('autoclave')")}
          ${makeEntryRow('פרטי ספק', card.vendor, 'phone', `searchContactByName('${esc(card.vendor)}')`)}
        </div>
      `;

      const bodyHtml = `
        ${extrasHtml}
        <div class="sheet-block">
          <div class="sheet-block-title"><span>נתוני מכשיר</span></div>
          <div class="eq-card-kv">
            <div class="eq-kv-row"><span class="eq-kv-lbl">סוג ציוד</span><span class="eq-kv-val">${escBidi(card.type)}</span></div>
            <div class="eq-kv-row"><span class="eq-kv-lbl">יצרן / ספק</span><span class="eq-kv-val">${escBidi(card.vendor)}</span></div>
            <div class="eq-kv-row"><span class="eq-kv-lbl">מיקום</span><span class="eq-kv-val">${escBidi(card.location)}</span></div>
            <div class="eq-kv-row"><span class="eq-kv-lbl">נפח</span><span class="eq-kv-val">${escBidi(card.volume)}</span></div>
            <div class="eq-kv-row"><span class="eq-kv-lbl">מספר סידורי</span><span class="eq-kv-val ltr">${esc(card.serial)}</span></div>
            <div class="eq-kv-row"><span class="eq-kv-lbl">מחולל קיטור משויך</span><span class="eq-kv-val">${escBidi(card.pairedUnit)}</span></div>
          </div>
        </div>
        <div class="sheet-block">
          <div class="sheet-block-title"><span>מפרט טיפולים תקופתיים</span></div>
          ${card.specs.map(sp => `
            <div class="eq-spec-row">
              <span class="insp-freq-outline freq-${sp.cls}">${esc(sp.freq)}</span>
              <span>${escBidi(sp.text)}</span>
            </div>
          `).join('')}
        </div>
        <div class="sheet-block">
          <div class="sheet-block-title"><span>הערות מערכת</span></div>
          <p>${escBidi(card.notes)}</p>
        </div>
        <div class="sheet-block">
          <div class="sheet-block-title"><span>תקלות ופתרונות מהספר (Tuttnauer)</span></div>
          ${FAULT_BOOK.filter(f => f.machine.includes('אוטוקלב Tuttnauer')).map(f => `
            <div style="padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
              <div style="font-weight:700;color:var(--text);margin-bottom:3px">${f.code ? `<span class="ltr-val" style="color:var(--primary)">${escBidi(f.code)}</span> — ` : ''}${escBidi(f.symptom)}</div>
              <div style="color:var(--text-muted);line-height:1.45">${escBidi(f.solution)}</div>
            </div>
          `).join('')}
        </div>
      `;

      openSheet(card.name, `${card.location} · סידורי ${card.serial}`, bodyHtml);
      return true;
    }

    /* ============================================================
       BARCODE SCANNER & VOICE SEARCH
       ============================================================ */
    let scannerStream = null;
    let scannerRaf = null;

    function stopBarcodeScanner(fromPop = false) {
      if (scannerRaf) { cancelAnimationFrame(scannerRaf); scannerRaf = null; }
      if (scannerStream) { scannerStream.getTracks().forEach(t => t.stop()); scannerStream = null; }
      const video = $('#scanner-video');
      if (video) video.srcObject = null;
      const overlay = $('#scanner-overlay');
      if (!overlay || !overlay.classList.contains('open')) return;
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      if (!fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
        suppressPop = true;
        try { history.back(); } catch { suppressPop = false; }
      } else if (fromPop && activeHistoryOverlays > 0) {
        activeHistoryOverlays--;
      }
    }

    async function startBarcodeScanner() {
      const overlay = $('#scanner-overlay');
      const video = $('#scanner-video');
      const statusEl = $('#scanner-status');
      if (!overlay) return;

      if (!overlay.classList.contains('open')) {
        activeHistoryOverlays++;
        pushNavState();
      }
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      statusEl.textContent = 'מפעיל מצלמה...';

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = 'מצלמה אינה זמינה — הקלידו סידורי או השתמשו בבדיקה המהירה';
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
        if (!overlay.classList.contains('open')) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        scannerStream = stream;
        video.srcObject = stream;
        await video.play();

        if ('BarcodeDetector' in window) {
          statusEl.textContent = 'כוונו את המצלמה לברקוד המכשיר';
          const detector = new BarcodeDetector({ formats: ['code_128', 'qr_code', 'ean_13', 'code_39'] });
          const scanLoop = async () => {
            if (!scannerStream) return;
            try {
              const codes = await detector.detect(video);
              if (codes && codes.length > 0) {
                if (navigator.vibrate) navigator.vibrate(60);
                stopBarcodeScanner();
                openEquipmentCardByBarcode(codes[0].rawValue);
                return;
              }
            } catch { /* ignored */ }
            scannerRaf = requestAnimationFrame(scanLoop);
          };
          scannerRaf = requestAnimationFrame(scanLoop);
        } else {
          statusEl.textContent = 'מצלמה פעילה — הקלידו סידורי או לחצו לבדיקת זיהוי';
        }
      } catch {
        statusEl.textContent = 'אין גישה למצלמה בתצוגה זו — הקלידו סידורי או לחצו לבדיקה';
      }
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
      $$('.bottom-nav-item').forEach(btn => {
        const active = btn.dataset.nav === viewName;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-current', active ? 'page' : 'false');
      });
      renderAll();
      scroller.scrollTop = scrollPositions[viewName] || 0;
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
      if ($('#bottom-sheet.open #pwa-status') && (techChanged || changed('theme') || changed('theme_auto'))) {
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
      // Theme toggle, Profile & Alerts
      const headerThemeBtn = $('#btn-theme-toggle');
      if (headerThemeBtn) {
        headerThemeBtn.addEventListener('click', () => {
          applyTheme(state.theme === 'light' ? 'dark' : 'light', false, true, true);
        });
      }
      $('#home-avatar').addEventListener('click', openProfileSheet);
      $('#btn-alerts').addEventListener('click', openAlertsSheet);

      // Sheet close controls
      $('#sheet-backdrop').addEventListener('click', () => closeSheet());
      $('#sheet-close').addEventListener('click', () => closeSheet());
      $('#sheet-back').addEventListener('click', () => closeSheet());

      // Primary navigation
      $$('.bottom-nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.nav;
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
        });
      });

      // Back buttons
      $('#eq-back-btn').addEventListener('click', goBackOneStep);
      $$('[data-go-back]').forEach(btn => btn.addEventListener('click', goBackOneStep));

      // Home Search & History
      const globalSearch = $('#global-search');
      globalSearch.addEventListener('input', e => {
        if (state.activeView !== 'home' && e.target.value.trim().length > 0) switchView('home');
        handleSearch(e.target.value);
      });
      globalSearch.addEventListener('focus', () => {
        if (!globalSearch.value.trim() && state.searchQueries.length) {
          $('#search-history-box')?.remove();
          const box = document.createElement('div');
          box.id = 'search-history-box';
          box.className = 'search-history-box';
          box.innerHTML = `
            <div class="search-history-head">
              <span class="section-title" style="margin:0;font-size:13.5px">חיפושים אחרונים</span>
              <button type="button" class="text-link-btn" id="clear-q-hist">ניקוי</button>
            </div>
            <div class="entries-card">
              ${state.searchQueries.map((q, i) => makeEntryRow(q, '', 'clock', `applySavedQuery(${i})`)).join('')}
            </div>
          `;
          $('#home-main-content').prepend(box);
          $('#clear-q-hist').addEventListener('click', () => {
            state.searchQueries = [];
            void commitLocal(() => saveStore('queries', []));
            box.remove();
          });
          refreshIcons();
        }
      });
      globalSearch.addEventListener('blur', () => {
        const q = globalSearch.value.trim();
        if (q) {
          void commitLocal(() => {
            const previous = loadStore('queries', [], ['ec-preview-queries']);
            state.searchQueries = [q, ...previous.filter(x => x !== q)].slice(0, 3);
            return saveStore('queries', state.searchQueries);
          });
        }
      });
      applySavedQuery = idx => {
        const q = state.searchQueries[idx];
        if (!q) return;
        globalSearch.value = q;
        handleSearch(q);
      };
      $('#search-clear').addEventListener('click', () => {
        globalSearch.value = '';
        handleSearch('');
      });

      // Scanner controls
      $('#btn-home-scan').addEventListener('click', startBarcodeScanner);
      $('#scanner-close-btn').addEventListener('click', () => stopBarcodeScanner());
      const manualInp = $('#scanner-manual-input');
      const submitManual = () => {
        const val = manualInp.value.trim();
        if (!val) return;
        stopBarcodeScanner();
        manualInp.value = '';
        openEquipmentCardByBarcode(val);
      };
      $('#scanner-manual-go').addEventListener('click', submitManual);
      manualInp.addEventListener('keydown', e => { if (e.key === 'Enter') submitManual(); });
      $('#scanner-demo-ac11').addEventListener('click', () => {
        if (navigator.vibrate) navigator.vibrate(45);
        stopBarcodeScanner();
        openEquipmentCardByBarcode('17120550');
      });

      // Voice Search
      const micBtn = $('#btn-home-mic');
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      micBtn.addEventListener('click', () => {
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
        micBtn.classList.add('recording');
        showToast('מאזין לחיפוש קולי...');
        rec.onresult = ev => {
          const transcript = ev.results[0][0].transcript;
          globalSearch.value = transcript;
          handleSearch(transcript);
        };
        rec.onerror = () => showToast('לא זוהה קול, נסה שוב');
        rec.onend = () => { activeRec = null; micBtn.classList.remove('recording'); };
        try { rec.start(); } catch { activeRec = null; micBtn.classList.remove('recording'); }
      });

      // Schedule controls + Unified Touch & Mouse Swipe (dx < 0 -> next month, dx > 0 -> prev month)
      $('#btn-sched-today').addEventListener('click', jumpToCurrentMonthSchedule);
      $$('#sched-ym-toggle [data-ym]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.schedBy = btn.dataset.ym;
          renderScheduleView();
          refreshIcons();
        });
      });
      const schedInp = $('#sched-search-input');
      const schedClr = $('#sched-search-clear');
      schedInp.addEventListener('input', e => {
        state.schedSearch = e.target.value;
        schedClr.classList.toggle('visible', state.schedSearch.trim().length > 0);
        renderScheduleView();
      });
      schedClr.addEventListener('click', () => {
        schedInp.value = '';
        state.schedSearch = '';
        schedClr.classList.remove('visible');
        renderScheduleView();
      });

      const monthCard = $('#mw-monthly-card');
      let swipeX = 0, swipeY = 0, swiping = false;
      const beginSwipe = (x, y) => { swipeX = x; swipeY = y; swiping = true; };
      const endSwipe = (x, y) => {
        if (!swiping) return;
        swiping = false;
        if (state.schedBy !== 'monthly') return;
        const dx = x - swipeX;
        const dy = Math.abs(y - swipeY);
        if (Math.abs(dx) < 52 || dy > 48) return;
        state.schedMonth = dx < 0 ? (state.schedMonth + 1) % 12 : (state.schedMonth + 11) % 12;
        renderScheduleView();
        refreshIcons();
      };
      monthCard.addEventListener('touchstart', e => beginSwipe(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      monthCard.addEventListener('touchend', e => endSwipe(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: true });
      monthCard.addEventListener('mousedown', e => beginSwipe(e.clientX, e.clientY));
      const onMouseUpSwipe = e => endSwipe(e.clientX, e.clientY);
      window.addEventListener('mouseup', onMouseUpSwipe);
      cleanups.push(() => window.removeEventListener('mouseup', onMouseUpSwipe));

      // Inspections controls
      $('#btn-open-records').addEventListener('click', () => openRecordsSheet());
      const inspInp = $('#insp-search-input');
      const inspClr = $('#insp-search-clear');
      inspInp.addEventListener('input', e => {
        state.inspSearch = e.target.value;
        inspClr.classList.toggle('visible', state.inspSearch.trim().length > 0);
        renderInspectionsView();
        refreshIcons();
      });
      inspClr.addEventListener('click', () => {
        inspInp.value = '';
        state.inspSearch = '';
        inspClr.classList.remove('visible');
        renderInspectionsView();
        refreshIcons();
      });
      $$('#insp-freq-strip [data-ifreq]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.inspFreqFilter = btn.dataset.ifreq;
          $$('#insp-freq-strip [data-ifreq]').forEach(b => b.classList.toggle('active', b === btn));
          renderInspectionsView();
          refreshIcons();
        });
      });

      // Equipment search
      const eqInp = $('#eq-search-input');
      const eqClr = $('#eq-search-clear');
      eqInp.addEventListener('input', e => {
        state.eqSearch = e.target.value;
        eqClr.classList.toggle('visible', state.eqSearch.trim().length > 0);
        renderEquipmentView();
        refreshIcons();
      });
      eqClr.addEventListener('click', () => {
        clearEqSearch();
        renderEquipmentView();
        refreshIcons();
      });

      // Contacts search & favorites
      $('#btn-fav-filter').addEventListener('click', () => {
        state.favOnly = !state.favOnly;
        renderTeamView();
        refreshIcons();
      });
      const ctInp = $('#ct-search-input');
      const ctClr = $('#ct-search-clear');
      ctInp.addEventListener('input', e => {
        state.ctSearch = e.target.value;
        ctClr.classList.toggle('visible', state.ctSearch.trim().length > 0);
        renderTeamView();
        refreshIcons();
      });
      ctClr.addEventListener('click', () => {
        ctInp.value = '';
        state.ctSearch = '';
        ctClr.classList.remove('visible');
        renderTeamView();
        refreshIcons();
      });

      // Keyboard & hardware back button
      const onKeyDown = (e) => {
        if (e.key === 'Tab' && $('#bottom-sheet').classList.contains('open')) {
          const controls = $$('#bottom-sheet :is(button, input, textarea, select, a[href], summary, [tabindex])')
            .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
          const first = controls[0], last = controls.at(-1);
          if (first && document.activeElement === (e.shiftKey ? first : last)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }
        if (e.key === 'Escape') {
          if ($('#scanner-overlay').classList.contains('open')) stopBarcodeScanner();
          else if ($('#bottom-sheet').classList.contains('open')) closeSheet();
        }
      };

      document.addEventListener('keydown', onKeyDown);
      let lastHash = window.location.hash;
      const onPopState = () => {
        if (window.location.hash !== lastHash) {
          lastHash = window.location.hash;
          if ($('#scanner-overlay').classList.contains('open')) stopBarcodeScanner(true);
          closeSheet(true);
          openLinkedView();
          return;
        }
        if (suppressPop) {
          suppressPop = false;
          return;
        }
        if ($('#scanner-overlay').classList.contains('open')) stopBarcodeScanner(true);
        else if ($('#bottom-sheet').classList.contains('open')) closeSheet(true);
        else goBackOneStep();
    };
    window.addEventListener('popstate', onPopState);
    cleanups.push(() => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    });
    }

    // Move the existing controls so resizing keeps the active view and its inputs.
    const wideScreen = window.matchMedia('(min-width: 769px)');
    const bar = $('.home-top-bar');
    const brandGroup = bar.querySelector('.header-brand-group');
    const greetingRow = $('.home-greeting-row');
    const homeSearchBar = $('#home-search-bar');
    const navigation = $('#bottom-nav');
    const headerActions = bar.querySelector('.header-actions');
    const viewHome = $('#view-home');
    const searchResWrap = $('#search-results-wrap');
    function positionNavigation() {
      if (wideScreen.matches) {
        scroller.before(bar);
        brandGroup.after(greetingRow);
        greetingRow.after(homeSearchBar);
        homeSearchBar.after(navigation);
        navigation.after(headerActions);
      } else {
        viewHome.prepend(bar);
        bar.after(greetingRow);
        greetingRow.after(homeSearchBar);
        homeSearchBar.after(searchResWrap);
        scroller.after(navigation);
      }
    }
    positionNavigation();
    wideScreen.addEventListener('change', positionNavigation);
    cleanups.push(() => wideScreen.removeEventListener('change', positionNavigation));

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
        $(equipment ? '#eq-search-input' : '#ct-search-input').value = search;
        $(equipment ? '#eq-search-clear' : '#ct-search-clear').classList.toggle('visible', !!search);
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

  window.__ecMob = {
    startBarcodeScanner,
    openNewInspection,
    printSavedRecord,
    openEquipmentCardByBarcode,
    openInspectionForm,
    openFaultDetailSheet,
    openFaultListSheet,
    openRecordsSheet,
    openTaskSheet,
    openDomainSheet,
    openGuidesSheet,
    jumpToContact,
    jumpToCurrentMonthSchedule,
    searchContactByName,
    applySavedQuery,
    renderFaultRowsHtml,
    setActiveTechnician,
    applyTheme,
    enableAutoTheme,
    closeSheet,
    showToast,
    refreshIcons,
    getTheme: () => state.theme,
    getEl: (id: string) => root.querySelector(`#${id}`),
  };

  return () => {
    clearTimeout(splashTimer);
    if (toastTimer) clearTimeout(toastTimer);
    if (themeSwitchTimer) clearTimeout(themeSwitchTimer);
    document.documentElement.classList.remove('theme-switching');
    systemDarkQuery.removeEventListener('change', onSystemThemeChange);
    try { stopBarcodeScanner(true); } catch { /* ignored */ }
    try { if (activeRec) activeRec.stop(); } catch { /* ignored */ }
    for (const fn of cleanups) {
      try { fn(); } catch { /* ignored */ }
    }
    delete window.__ecMob;
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mobile-theme');
  };
}
