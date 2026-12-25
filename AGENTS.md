# AGENTS.md — כללי עבודה מחייבים לפרויקט MECHANIX 2.0

מסמך זה מגדיר את כללי העבודה וההחלטות העסקיות המחייבות עבור כל מפתח או סוכן AI הפועל על קוד המקור של **MECHANIX 2.0**.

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

- **אסור להריץ `git init`, `git push` או Deploy לייצור** מתיקייה זו ללא אישור מפורש (קיים מאגר `MECHANIX` חיצוני).
- **אין מנגנון fallback שקט לציוד שגוי** (כגון `|| equipment[0]`). כאשר יש מספר התאמות לציוד או בחיפוש QR — יש לחייב בחירה מפורשת; כאשר אין התאמה — לחסום ולהציג הודעה.
- **שעון מערכת:** כל חישוב תאריך חייב לעבור דרך `src/domain/clock.ts` (`Asia/Jerusalem`). אין לקודד שנים או תאריכים קשיחים ברכיבי UI.
- **שכבת אחסון:** העדפות UI (`theme`, `currentUserId`) נשמרות תחת מפתח נפרד (`mechanix_2_ui_prefs_v1`) כדי ששינוי ערכת נושא בלשונית אחת לא ידרוס נתוני תחזוקה בלשונית אחרת.
- **אימות חובה לאחר כל שינוי:**
  1. `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`
  2. `npm test`
  3. `npm run lint`
  4. בניית `vite build` נקייה (לתיקייה זמנית או `dist` לפי שלב).

---

## 3. עבודה חסכונית בטוקנים ובדיקות מדורגות

- חפש עם `rg` לפני קריאת קובץ; קרא רק טווחי שורות ממוקדים בקבצים גדולים (`package-lock.json`, `seedData.ts`, `theme.css`, `MechanixContext.tsx`, `aerospace-mobile.css`).
- בצע diff מינימלי, הרץ פקודות עם פלט שקט, והחזר סיכום קצר (עד 6 שורות).
- **מדיניות בדיקות מדורגת:**
  - תיעוד ← `npx vitest run src/test/phase5.architectureAndDocs.test.tsx`
  - CSS (כולל `src/views/equipment.css`) ← `npx vitest run src/test/phase6.designTokens.test.tsx`
  - רכיב בודד ← `npx eslint <file>` + הטסט הספציפי + `npm run typecheck`
  - לוגיקה / נתונים / הרשאות / הדפסה ← הטסט התואם ב-`src/test/`
  - סיום משימה ← `npm run typecheck && npm run lint && npm test && npm run build`

