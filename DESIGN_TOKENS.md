# DESIGN_TOKENS.md — מערכת העיצוב של MECHANIX 2.0

שפת העיצוב של **MECHANIX 2.0** משלבת **Cyber White LED (Soft Ceramic)** במצב בהיר ו־**Matte Graphite** במצב כהה, תוך שמירה על קריאות גבוהה (WCAG AA) בסביבת שטח רפואית־הנדסית ו־RTL עברי מלא.

---

## 1. טוקני צבע (Light & Dark Mode)

| Token | Light Mode (`:root`) | Dark Mode (`[data-theme='dark']`) | ייעוד |
| --- | --- | --- | --- |
| `--bg` | `#eef2f6` | `#18181b` | רקע ראשי של האפליקציה |
| `--surface` | `#f5f7fa` | `#252529` | כרטיסים, Header, מגירות |
| `--surface-elevated` | `#ffffff` | `#2c2c32` | משטחים מוגבהים |
| `--surface-recessed` | `#e8eef5` | `#151518` | שדות קלט, משטחים שקועים, תגיות `pill` |
| `--border` | `#c8d0da` | `rgba(255, 255, 255, 0.1)` | קווי גבול ראשיים |
| `--border-subtle` | `rgba(148, 163, 184, 0.25)` | `rgba(255, 255, 255, 0.06)` | מפרידים עדינים בטבלאות ובתוך כרטיסים |
| `--text` | `#0f172a` | `#f1f5f9` | טקסט ראשי |
| `--text-secondary` | `#334155` | `#cbd5e1` | טקסט משני |
| `--text-muted` | `#526277` | `#94a3b8` | תוויות עזר ומטא־דאטה (עומד ב־WCAG AA על משטחים קרמיים) |

---

## 2. צבעי הדגשה, פוקוס וסטטוס (Semantic & LED Accents)

| Token | ערך (Light / Dark) | משמעות תפעולית |
| --- | --- | --- |
| `--led-start` | `#007fff` | צבע פעולה ראשי (LED Primary Start) |
| `--led-end` | `#1cc8ff` | גרדיאנט LED משלים |
| `--led-glow` | `0 0 14px rgba(28, 200, 255, 0.36)` | הילת LED מדודה לפעולות CTA ולטאב פעיל |
| `--focus-ring` | `0 0 0 3px rgba(0, 127, 255, 0.32)` / `rgba(28, 200, 255, 0.36)` | טבעת פוקוס נגישה (`:focus-visible`) |
| `--status-ok` | `#00c83c` | תקין / פעיל (`dot-ok`) |
| `--status-warn` | `#ff6d00` | בטיפול / התראה מוקדמת / ממתין לאימות (`dot-warn`) |
| `--status-err` | `#ef4444` | מושבת / חריגה נעולה / ליקוי פתוח / פג תוקף (`dot-err`) |
| `--status-ext` | `#8f00ff` | טיפול גורם חוץ / רגולציה (`dot-ext`) |
| `--status-info` | `#007fff` | מידע / צוות פנימי / חתום ומתויק (`dot-info`) |

---

## 3. סולמות ריווח, רדיוס ושכבות (Spacing, Radius & Z-Index)

- **Spacing:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`).
- **Radius:** `--radius-sm` (`8px`), `--radius-md` (`11px`), `--radius-lg` (`16px`), `--radius-xl` (`20px`), `--radius-pill` (`999px`).
- **Z-Index:** `--z-header` (`40`), `--z-mobile-nav` (`45`), `--z-drawer` (`60`), `--z-modal` (`65`).

---

## 4. נגישות, תנועה, טיפוגרפיה ו־RTL/BiDi

- **גופן ממשק (`--font-sans`):** `'Rubik', 'Heebo', 'Segoe UI', system-ui, -apple-system, sans-serif`
- **גופן מונוספייס (`--font-mono`):** `'JetBrains Mono', 'Cascadia Code', 'Consolas', ui-monospace, monospace`
- **פוקוס מקלדת (`:focus-visible`):** מוחל גלובלית על כפתורים, קישורים ושדות קלט באמצעות `var(--led-start)` ו־`var(--focus-ring)`.
- **הפחתת תנועה (`prefers-reduced-motion: reduce`):** משתיק אוטומטית אנימציות (`pulseGlow`) ומעברים.
- **מצב מושבת (`:disabled`):** אחיד לכל כפתורי `.btn-led`, `.btn-tactile`, `.btn-danger` ו־`.pill`.
- **RTL/BiDi:** ברירת מחדל `direction: rtl`; מזהים/תאריכים/טלפונים תחת `.mono`; טקסטים מספריים ב־SVG עם `direction="ltr"` ו־`unicodeBidi="bidi-override"`.

---

## 5. תכנון שלבי ההמשך (Phases 7–9)

- **Phase 7:** פתרון חיתוך הניווט הדסקטופי מתחת ל־1920px (`1024px`–`1440px`) וליטוש קוקפיט.
- **Phase 8:** מובייל, רספונסיביות, נגישות (`aria-modal`, Focus Trap, גישה מלאה לכל 8 המסכים במובייל).
- **Phase 9:** סגנונות הדפסה A4 ייעודיים לטפסי ביקורת חתומים (ביטול רקע מודאל וחיתוך חתימה).
