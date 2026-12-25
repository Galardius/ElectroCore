# DESIGN_TOKENS.md — מערכת העיצוב של MECHANIX

MECHANIX הוא פורטל תחזוקה טכני. הממשק נועד לדיוק ולתפעול מהיר, לא לשיווק: Matte Graphite כברירת מחדל, Cyber White למצב יום, הפרדת משטחים בקווי hairline, צבע רק למשמעות מוגדרת, ותמיכה ב־RTL ובהדפסת A4.

זהו מקור האמת לעיצוב. הטוקנים ממומשים ב־`src/styles/theme.css`; הרכיבים צורכים aliases קיימים כדי לשמור תאימות. המערכת פועלת ב־React/CSS רגיל — הוראות Tailwind, shadcn ו־`components.json` מהמפרט המקורי אינן חלות עד למעבר טכנולוגי יזום.

## 1. עקרונות חובה

- **Matte surfaces:** משטחים שטוחים וקווי גבול 1px; בלי Neumorphism, כרטיסים נפוחים או צללים כבדים.
- **Cyber White LED:** לבן־קר/גרפיט לפעולה ראשית, פריט פעיל ופוקוס. בלי ניאון או זוהר גיימרי.
- **Hairline:** היררכיה באמצעות שכבות וקווי הפרדה, לא באמצעות הרבה צבעים/צללים.
- **צבע = משמעות:** `success`, `warning`, `destructive`, `info` שמורים לסטטוסים. צבעי התדירות הם סיווגי תחזוקה בלבד ומשמשים רק בלוח הטיפולים.
- **Dark first:** ברירת המחדל Matte Graphite. בחירת משתמש שמורה ב־`mechanix_2_ui_prefs_v1` גוברת עליה ומוחלת לפני הציור הראשון.
- **דו־מצביות והדפסה:** גם כהה וגם בהיר חייבים להיות קריאים; הדפסת A4 תמיד לבן/דיו כהה וללא אנימציה/צל.
- אין להכניס צבעי HEX/RGB/HSL/OKLCH לרכיבי React. צבעים מוגדרים בטוקנים בלבד.
- לא להוסיף Tailwind, shadcn, `components.json` או ספריות אנימציה רק כדי לממש את המפרט הזה.

## 2. טוקנים סמנטיים

הצבעים מוגדרים ב־OKLCH ב־`theme.css`. הערכים הבאים מתארים את היעד; aliases כמו `--bg`, `--surface`, `--text`, `--led-text` ו־`--status-*` מחברים את קוד ה־CSS הקיים לטוקנים החדשים.

| תפקיד | בהיר | כהה |
|---|---|---|
| `--background` | `oklch(0.99 0.002 260)` | `oklch(0.155 0.005 260)` |
| `--foreground` | `oklch(0.16 0.005 260)` | `oklch(0.97 0.003 260)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.195 0.006 260)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.215 0.006 260)` |
| `--primary` | `oklch(0.18 0.006 260)` | `oklch(0.96 0.006 250)` |
| `--primary-foreground` | `oklch(0.985 0.002 260)` | `oklch(0.16 0.005 260)` |
| `--secondary` | `oklch(0.955 0.003 260)` | `oklch(0.245 0.006 260)` |
| `--muted` | `oklch(0.955 0.003 260)` | `oklch(0.23 0.005 260)` |
| `--muted-foreground` | `oklch(0.49 0.006 260)` | `oklch(0.70 0.008 260)` |
| `--accent` | `oklch(0.945 0.004 260)` | `oklch(0.26 0.007 260)` |
| `--led` | `oklch(0.24 0.018 245)` | `oklch(0.94 0.02 230)` |
| `--led-muted` | `oklch(0.93 0.008 245)` | `oklch(0.94 0.02 230 / 10%)` |
| `--border` | `oklch(0.89 0.004 260)` | `oklch(1 0 0 / 10%)` |
| `--input` | `oklch(0.62 0.006 260)` | `oklch(0.51 0.006 260)` |
| `--ring` | `oklch(0.45 0.008 260)` | `oklch(0.78 0.008 255)` |

`--border` הוא hairline עדין; גבולות שדות משתמשים ב־`--input`; פוקוס משתמש ב־`--ring`. ניגודיות נדרשת: טקסט רגיל ≥4.5:1, גבול שדה ופוקוס ≥3:1 מול המשטח המתאים. יש לאמת את הזוגות אחרי רינדור, לא להניח שהערך התיאורטי מספיק.

טוקני מצב:

| משמעות | Light | Dark |
|---|---|---|
| destructive | `oklch(0.51 0.20 27)` | `oklch(0.68 0.19 25)` |
| warning | `oklch(0.82 0.15 80)` | `oklch(0.78 0.15 78)` |
| success | `oklch(0.52 0.13 155)` | `oklch(0.72 0.14 155)` |
| info | `oklch(0.50 0.12 240)` | `oklch(0.74 0.11 235)` |

כל מצב כולל גם `*-foreground`; אין להשתמש בלבן קשיח על destructive או בצבע מצב כקישוט. Badge מצב מציג גם תווית או אייקון, לא צבע לבדו.

## 3. סיווגי טיפולים בלוח

הצבעים האלו הם קטגוריות תפעוליות נפרדות מצבעי הסטטוס; אין להשתמש בהם בכרטיסים כלליים, כפתורי פעולה או קישוט:

| קטגוריה | צבע בהיר | צבע כהה |
|---|---|---|
| חודשי | ירוק `oklch(0.43 0.11 155)` | ירוק `oklch(0.76 0.13 155)` |
| רבעוני | כתום `oklch(0.47 0.14 55)` | כתום `oklch(0.80 0.13 78)` |
| שנתי / חצי־שנתי / 14 חודשים | כחול `oklch(0.45 0.12 245)` | כחול `oklch(0.77 0.10 235)` |
| גורם חוץ | סגול `oklch(0.48 0.16 300)` | סגול `oklch(0.77 0.13 305)` |
| באיחור | `--destructive` | `--destructive` |

הטוקנים `--frequency-monthly`, `--frequency-quarterly`, `--frequency-yearly`, `--frequency-external` וה־surface המקביל מוגדרים בשני themes. בלוח משתמשים ב־`data-frequency`, `data-external` ו־`data-overdue`; איחור גובר על תדירות/גורם מבצע. תמיד מציגים גם תווית מילולית לצד צבע.

## 4. רכיבי בסיס והצללה

- **כרטיס:** רקע `--card`, גבול `--border`, רדיוס מהסקאלה, shadow hairline בלבד.
- **Popover/Drawer/Modal:** `--popover`, גבול עדין וצל שכבה אחד.
- **פעולה ראשית:** `--primary` עם `--primary-foreground`; ללא גרדיאנט קישוטי.
- **פעולה משנית:** `--secondary` / `--secondary-foreground` או משטח כרטיס עם `--border`.
- **קלט:** `--muted`/`--input`; טבעת פוקוס `--ring`, ללא inset Neumorphic.
- **סטטוס:** זוג `status`/`status-foreground`, surface תואם ותווית/אייקון.
- **Glow:** `--shadow-led` שמור לפריט שנבחר או לפוקוס. לכל היותר רכיב מודגש אחד בזמן.
- **גרדיאנט וצל כבד:** לא להשתמש במסכי מידע, טבלאות, תאים או ניווט. צל עמוק נשמר למגירה/מודל.

## 5. טיפוגרפיה ונתונים טכניים

- משפחת ממשק: `Heebo`, fallback ל־`Noto Sans Hebrew`, `Inter`, system sans.
- קודים/מדידות: `JetBrains Mono`, fallback ל־`Geist Mono`/system monospace.
- `--text-xs`: 12px; `--text-sm` ו־`--text-base`: 14px; `--text-md`: 16px; `--text-lg`: 18px; `--text-xl`: 20px; `--text-2xl`: 24px.
- כותרת מסך 24px/600; מקטע 18px/600; כרטיס 14px/600; גוף 14px/400; label 12px/500.
- מזהים, תאריכים ומדידות משתמשים ב־`.mech-code` או ב־alias הוותיק `.mono`: `tabular-nums`, `direction:ltr`, `unicode-bidi:isolate`.

## 6. רדיוס, ריווח ותנועה

- בסיס רדיוס: `--radius: 0.375rem`; כל סקאלה נגזרת ממנו: `sm ×0.6`, `md ×0.8`, `lg ×1`, `xl ×1.4`, `2xl ×1.8`, `3xl ×2.2`, `4xl ×2.6`. אין radius נפרד קשיח ברכיב.
- ריווח: 4, 8, 12, 16, 20, 24, 32, 40, 48px.
- גובה פעולה מינימלי: 44px במובייל, 36px בדסקטופ.
- מעברים קצרים 120–200ms. `prefers-reduced-motion` מבטל תנועה; לכל היותר אפקט כבד אחד במסך.
- אסור להוסיף `three`, OGL/WebGL, Motion כפול או אנימציות פיצול טקסט עברי ללא אישור מפורש.

## 7. RTL, רספונסיביות וניווט

- `html` נשאר `dir="rtl"`; כל CSS חדש משתמש במאפיינים לוגיים (`margin-inline`, `padding-inline`, `inset-inline-*`, `border-inline-*`, `text-align:start/end`).
- אין להפוך באופן גלובלי חצי ניווט קיימים; יש לבדוק את כיוון הפעולה לפי ההקשר וה־RTL.
- עד 768px משתמשים ב־bottom navigation, כרטיסי מדדים דו־עמודתיים, מטרות מגע 44px ותצוגת יום/agenda.
- בין 769–1050px משתמשים בפריסה קומפקטית ובטבלאות כרטיסיות; מעל 1050px פריסת דסקטופ רחבה.
- תאי לוח: 44px ומעלה במובייל; 112px ומעלה בדסקטופ.

## 8. הדפסת A4

- `@page`: A4 portrait, שוליים 12mm.
- גם בהדפסה מתוך Dark Mode: לבן כרקע, foreground כהה, גבולות קריאים; אין glow/צל/אנימציה/מעבר.
- `.no-print` מוסתר ו־`.print-only` מוצג; טבלאות, שורות וטופסי ביקורת לא נחתכים.
- כל שינוי למסמך/מודאל חייב להיבדק דרך `src/test/phase9.printDocuments.test.tsx`.

## 9. תחזוקת המפרט ובדיקות

- שינוי palette, typography, radius, shadow או כללי בסיס מחייב עדכון של מסמך זה ושל `src/styles/theme.css`.
- שינוי נראות צריך להשתמש בטוקן קיים; הוספת טוקן מחייבת לתעד מתי/למה להשתמש בו ולהוסיף אותו ל־light וגם ל־dark.
- בדיקות CSS: `npx vitest run src/test/phase6.designTokens.test.tsx`.
- בדיקות theme/default: `src/test/app.baseline.test.tsx`; בדיקות הדפסה: `src/test/phase9.printDocuments.test.tsx`.
- לפני שינוי קוד מרובה קבצים: `npm run typecheck && npm run lint && npm test && npm run build`.
- QA חזותי: light/dark, מסך נייד ודסקטופ, focus, reduced motion, קריאות מצב, contrast, והדפסה A4 מתוך Dark Mode.
