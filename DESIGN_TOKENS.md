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
| `--led-start` | `#007fff` | תאורה וקווי הדגשה |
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

- **גופן ממשק (`--font-sans`):** `'Heebo', 'Segoe UI', system-ui, -apple-system, sans-serif`
- **גופן מונוספייס (`--font-mono`):** `'JetBrains Mono', 'Cascadia Code', 'Consolas', ui-monospace, monospace`
- **פוקוס מקלדת (`:focus-visible`):** מוחל גלובלית על כפתורים, קישורים ושדות קלט באמצעות `var(--led-text)` ו־`var(--focus-ring)`.
- **הפחתת תנועה (`prefers-reduced-motion: reduce`):** משתיק אוטומטית אנימציות (`pulseGlow`) ומעברים.
- **מצב מושבת (`:disabled`):** אחיד לכל כפתורי `.btn-led`, `.btn-tactile`, `.btn-danger` ו־`.pill`.
- **RTL/BiDi:** ברירת מחדל `direction: rtl`; מזהים/תאריכים/טלפונים תחת `.mono`; טקסטים מספריים ב־SVG עם `direction="ltr"` ו־`unicodeBidi="bidi-override"`.

---

## 5. צבע לפי שימוש

ערכי המקור נמצאים ב־src/styles/theme.css. צבעי הנקודות בסעיף 2 מיועדים לאינדיקציה לצד תיאור מילולי.
לקישורים ולפוקוס משמש --led-text (#0056c7 בבהיר, #60a5fa בכהה).
לטקסט לבן (--on-cta) משמשים --led-cta-start (#0052cc) ו־--led-cta-end (#0066e6), או --alert-solid (#b91c1c) במונה התראות.
לכל מצב משתמשים בזוג --status-*-text ו־--status-*-surface לפי הסדר בטבלה.

| מצב | בהיר | כהה |
|---|---|---|
| ok | #136337 / #e1f5e9 | #8ee5ae / #143424 |
| warn | #863b08 / #fff1db | #ffc27a / #402910 |
| err | #a71926 / #fde8ea | #ffa9b1 / #421f28 |
| info | #084fa8 / #e4efff | #91c5ff / #172f49 |
| ext | #6824a8 / #f1e7ff | #d7b1ff / #332147 |

--danger-text ו־--danger-bg מפנים לזוג err. המסגרת --danger-border נשארת נפרדת.
יעד הניגודיות לטקסט רגיל הוא 4.5:1 לפחות על הרקע המיועד.

## 6. גופנים, מידות ותנועה

קובצי WOFF2 משתנים ב־public/fonts עם רישיונות OFL וטעינת swap מקומית.
Heebo לעברית ולטינית במשקלים 100–900, JetBrains Mono ללטינית ולמספרים במשקלים 100–800.
מקור הקבצים בחבילות @fontsource-variable/heebo ו־@fontsource-variable/jetbrains-mono.

| סיומת --text- | rem | שימוש |
|---|---:|---|
| xs | 0.75 | תווית קצרה |
| sm | 0.8125 | מידע משני |
| base | 0.875 | תוכן וכפתורים |
| md | 1 | שדות |
| lg | 1.125 | כותרת כרטיס |
| xl | 1.375 | כותרת אזור |
| 2xl | 1.75 | כותרת מסך |
| display | 2.25 | מדד מרכזי |

מרווחים נוספים --space-8, --space-10, --space-12 שווים 32, 40, 48 פיקסלים בהתאמה.
עומק לפי רכיב תחת --shadow- עם הסיומות inset, card-sm, card, header, nav, sheet, drawer, modal.
מעברים תחת --duration-fast (140ms), --duration-base (220ms), --duration-slow (240ms) עם --ease-standard.
העדפת הפחתת תנועה גוברת על המעברים. סגנונות הדפסה נשארים נפרדים.

## 7. רוחב וניווט

- טופס ביקורת פעיל מוגבל ל־960px באמצעות `--width-form`. חלונות QR ותיק ארכיון נשארים קומפקטיים.
- `--width-content` מגביל את מסכי הכרטיסים ל־1440px. ציוד, לוח טיפולים וביקורות משתמשים ב־`--width-wide` עד 1600px.
- מכולת `shell` קובעת את הפריסה לפי רוחבה. עד 768px מופיע ניווט תחתון, עד 1050px בדסקטופ מוצגות תוויות קצרות, ומ־1280px מוצגים גם אייקונים לצד התוויות המלאות.
- תצוגת הנייד המקדימה מגבילה את רוחב המעטפת ל־480px. מתג ההדמיה מופיע רק כשהחלון עצמו רחב מ־768px.

## 8. רכיבי ממשק משותפים

רכיבי `src/components/ViewControls.tsx` מקבלים ערכים ופעולות מהמסך. המסך אחראי לסינון, לנתונים ולהרשאות.

- `ViewHeader` מאחד כותרת, תיאור ואזור לפעולות. `SearchField` מקבל שם נגיש נפרד מטקסט הדוגמה.
- `SegmentedControl` מציג קבוצת כפתורים עם בחירה יחידה. `ActionCard` ו־`MetricCard` הם כפתורים טבעיים ללא פקדים פנימיים. רק כרטיס שמשמש לבחירה מקבל `aria-pressed`.
- `EmptyState` מציג הודעת מצב ופעולת איפוס. בתוך טבלה הוא משאיר את המסגרת לטבלה.
- `Notice` מציג אזהרות והודעות מידע עם סמל וטקסט. הודעות מידע משתמשות ב־`status` ואזהרות ב־`alert`.

### משוב תנועתי
- כניסת מסך, תפריט פרופיל ואישור העתקה משתמשים ב־`--duration-fast`. שינוי השקיפות במסך שומר על מיקום חלונות קבועים.
- פתיחת מגירה, חלון או תפריט ״עוד״ משתמשת ב־`--duration-base` ו־`--ease-standard`. הסגירה מיידית כדי להחזיר מיקוד ללא השהיה.
- משוב לחיצה משנה בהירות. נקודת תקלה פועמת פעמיים ונשארת גלויה.
- הנפשות כניסה וחיווי מוגבלות ל־`screen` עם `prefers-reduced-motion: no-preference`. בהדפסה ובהפחתת תנועה נשמרים החיוויים הסטטיים.
