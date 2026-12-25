# AGENTS.md — כללי עבודה מחייבים לפרויקט MECHANIX

מסמך זה מגדיר את כללי העבודה וההחלטות העסקיות המחייבות עבור כל מפתח או סוכן AI הפועל על קוד המקור של **MECHANIX**.

---

## 1. עשר ההחלטות העסקיות המחייבות

1. **ביקורת עם ליקויים (`passed_with_issues`):**
   - מתועדת כ־`בוצעה עם ליקויים` (נפרד מסטטוס החתימה `חתום ומתויק`).
   - פותחת אוטומטית משימת **Corrective Action** נפרדת ומתועדת.
   - התראת הליקוי נשארת פעילה בפעמון ההתראות עד להשלמת הטיפול ואישור סגירה ע״י גורם מורשה.
2. **הפרדה מלאה בין 6 תחומי אחריות:**
   - `Maintenance Plan` (`MaintenanceSchedule`)
   - `Inspection Execution` (`ActiveInspectionSession`)
   - `Inspection Result` (`InspectionResult`: `passed` / `passed_with_issues`)
   - `Equipment Operational Status` (`active` / `maintenance` / `down`)
   - `Corrective Actions` (`CorrectiveAction`)
   - `Return to Service` (`ReturnToServiceRecord`)
3. **החזרה לשירות (Return to Service):**
   - חתימה על ביקורת **לעולם אינה מחזירה ציוד אוטומטית לכשירות (`active`)**.
   - ציוד במצב `down` דורש אישור מפורש של גורם מוסמך (`manager` / `admin`) עם תיעוד נימוק.
   - ציוד במצב `maintenance` דורש פעולה מפורשת ונפרדת של גורם מורשה (`technician` / `manager` / `admin`) עם תיעוד נימוק.
   - **אין להמציא סמכויות מקצועיות או דרישות בטיחות רפואיות.**
4. **ביקורות NA וסעיפי חובה:**
   - ביקורת שכל סעיפיה `na` **אינה ניתנת להשלמה**.
   - התבנית (`InspectionTemplate`) תומכת ב־`mandatory_item_indices`, `critical_item_indices` ו־`require_na_justification` — אין להמציא סעיפי חובה מקצועיים בקוד.
   - נתמכים שני דגמי ביקורת: `single_equipment` (ציוד קריטי כגון אוטוקלבים) ו־`fleet_round` (סבב ציוד מרובה כגון שוטפי סירים).
5. **מדיניות תזמון:**
   - `fixed_calendar` היא ברירת המחדל לתוכנית השנתית (ביצוע מאוחר אינו מזיז אוטומטית את עוגן השנה).
   - `floating` זמינה כהגדרה פרטנית למשימה.
   - חישוב מועד הבא מבוסס תדירויות קלנדריות אמיתיות (`interval_months` / `addCalendarMonthsIso`) ולא קפיצות קבועות של 30 יום.
6. **13 פריטי ציוד שאינם מתוזמנים:**
   - **אין להפעיל תזמון אוטומטית** עבור 13 הפריטים החסרים.
   - יש להציג רשימת השלמות לקריאה בלבד לאישור מנהל המערכת (כולל הערת `ELV-MAIN` המקושר כרגע ל־`hoists`).
7. **הרשאות (RBAC):**
   - 4 תפקידים: `admin`, `manager`, `technician`, `viewer` (הפרדה בין ניהול מערכת ונתוני בסיס לבין ניהול מקצועי).
8. **אישורי ספקים:**
   - התראת פקיעה ראשונית **45 ימים לפני תאריך התפוגה** (ניתנת להגדרה בטווח 1–365 ימים).
   - אין לסמן אישור חדש כ־`verified` ללא פעולת אימות מפורשת.
9. **ספר תקלות (`FaultsView`):**
   - חובה להציג את שדה `parts` (חלקי חילוף) בכל מקום שבו הוא מכיל מידע.
10. **תיעוד הפרויקט:**
    - המבנה המאושר כולל 4 קבצים בלבד בשורש: `README.md`, `AGENTS.md`, `ARCHITECTURE_AND_DATA.md`, `DESIGN_TOKENS.md`.

---

## 2. כללי הנדסה ובטיחות קוד

- **אסור להריץ `git init`, דחיפה ישירה ל־`main`, `merge` או Deploy לייצור** ללא אישור מפורש (דחיפה לענף ייעודי ופתיחת PR מותרות לפי סעיף 4).
- **מנהל חבילות יחיד ותאימות לאחור:** מנהל החבילות היחיד בפרויקט הוא `npm` (`package-lock.json`) — ללא `bun.lock` וללא מחיקת ניקוי המטמון הישן `electrocore-app-` מ־`public/sw.js`.
- **אין מנגנון fallback שקט לציוד שגוי** (כגון `|| equipment[0]`). כאשר יש מספר התאמות לציוד או בחיפוש QR — יש לחייב בחירה מפורשת; כאשר אין התאמה — לחסום ולהציג הודעה.
- **שעון מערכת:** כל חישוב תאריך חייב לעבור דרך `src/domain/clock.ts` (`Asia/Jerusalem`). אין לקודד שנים או תאריכים קשיחים ברכיבי UI.
- **שכבת אחסון:** העדפות UI (`theme`, `currentUserId`) נשמרות תחת מפתח נפרד (`mechanix_2_ui_prefs_v1`) כדי ששינוי ערכת נושא בלשונית אחת לא ידרוס נתוני תחזוקה בלשונית אחרת.
- **אימות ובדיקות:** לפי המדיניות המדורגת בסעיף 3 — בדיקה מדורגת לשינוי נקודתי, ובדיקה מלאה (`npm run typecheck && npm run lint && npm test && npm run build`) לפני פתיחת PR בשינויי קוד/מרובי קבצים.

## 2.1 כללי עיצוב מחייבים

- `DESIGN_TOKENS.md` הוא מקור האמת לשפה החזותית; הטוקנים ממומשים ב־`src/styles/theme.css` ומחוברים לערכת העיצוב הקיימת דרך aliases.
- אין להכניס צבעי HEX/RGB/HSL/OKLCH לרכיבי React. השתמשו בטוקנים סמנטיים (`--background`, `--foreground`, `--card`, `--primary`, `--destructive`, `--warning`, `--success`, `--info`, `--border`, `--input`, `--ring`) ובטוקני תדירות רק בלוח הטיפולים.
- שמרו צבעי success/warning/destructive למשמעות תפעולית. צבעי חודשי/רבעוני/שנתי/גורם חוץ נפרדים, מותרים רק לסיווג טיפול בלוח ולא לקישוטים.
- הממשק מתחיל בכהה ומכבד בחירת theme שמורה ב־`mechanix_2_ui_prefs_v1`. אין לשנות את מפתח ההעדפות או להוסיף מערכת theme מקבילה.
- השפה היא Matte Graphite / Cyber White LED ו־hairline: כרטיסים עם קו דק, צל מינימלי, ללא זוהר/גרדיאנט דקורטיבי. לא להוסיף תלויות Tailwind/shadcn או קובץ `components.json`; הפרויקט משתמש ב־React/CSS רגיל.
- CSS חדש משתמש במאפיינים לוגיים (`margin-inline`, `padding-inline`, `inset-inline-*`, `border-inline-*`, `text-align: start/end`). קודים/תאריכים משתמשים ב־`.mech-code` או alias `.mono` עם `tabular-nums`, `direction:ltr`, ו־`unicode-bidi:isolate`.
- כבדו `prefers-reduced-motion`, מגבלת אפקט כבד אחד למסך, והדפסה A4 נקייה מ־theme כהה, צללים, אנימציה ו־`.no-print`.

---

## 3. עבודה חסכונית בטוקנים ובדיקות מדורגות

- חפש עם `rg` לפני קריאת קובץ; קרא רק טווחי שורות ממוקדים בקבצים גדולים (`package-lock.json`, `seedData.ts`, `theme.css`, `MechanixContext.tsx`, `aerospace-mobile.css`).
- בצע diff מינימלי והרץ פקודות עם פלט שקט. פורמט הסיכום הסופי מוגדר בסעיף 4.
- **מדיניות בדיקות מדורגת:**
  - תיעוד (`*.md` בלבד) ← `npx vitest run src/test/phase5.architectureAndDocs.test.tsx`
  - CSS (כולל `src/views/equipment.css`) ← `npx vitest run src/test/phase6.designTokens.test.tsx`
  - רכיב בודד ← `npx eslint <file>` + הטסט הספציפי + `npm run typecheck`
  - מיפוי טסטים ממוקד (`src/test/`):
    - `domain` ← `phase2.businessLogic.test.tsx`
    - `storage` ← `phase3.persistenceAndData.test.tsx`
    - `seedData.ts` ← `seedData.integrity.test.ts`
    - `auth` ← `phase10.authAndBackend.test.tsx`
    - הדפסה ← `phase9.printDocuments.test.tsx`
    - פונקציונליות / קוקפיט / מוכנות ← `phase4.functionalFixes.test.tsx` / `phase7.desktopRefinement.test.tsx` / `phase11.pilotReadiness.test.tsx`
  - לפני PR בשינויי קוד / שינויים מרובי קבצים ← `npm run typecheck && npm run lint && npm test && npm run build`

---

## 4. סנכרון אוטומטי וקישור תצוגה מקדימה

- **בתחילת כל משימה:** בצע `git fetch origin` ופתח ענף ייעודי מ־`origin/main` העדכני (אין לעבוד ישירות על `main`).
- **בסוף כל משימה:** בשינויי קוד הרץ בדיקה מלאה (`npm run typecheck && npm run lint && npm test && npm run build`), ובשינויי תיעוד בלבד (`*.md`) הרץ רק `npx vitest run src/test/phase5.architectureAndDocs.test.tsx`. לאחר שהבדיקות עוברות בצע `commit`, דחוף לענף ופתח PR ל־`main` (ללא `merge` וללא `deploy` ידני).
- **קישור לצפייה בסיכום** (רק בשינויי קוד/ממשק; דלג בשינויי `*.md` בלבד):
  1. אחרי פתיחת ה־PR, משוך את קישור התצוגה המקדימה (Preview URL) האמיתי מהבדיקות או התגובות של ה־PR (לדוגמה דרך `gh pr view --comments` ו־`gh pr checks` — אם הבנייה עדיין רצה, המתן עד ~90 שניות ובדוק שוב).
  2. רק אם לא נוצר Preview URL חיצוני, השתמש בקישור Preview חשוף של הסביבה (אם קיים). אל תציג קישור `localhost:3000` מת במצב Remote — ציין במפורש אם אין קישור חיצוני זמין.
- **פורמט סיכום סופי (עד 5 שורות):** `שם ענף | קישור ל-PR | קישור לצפייה (Preview) | תוצאת בדיקות | חסם`.
