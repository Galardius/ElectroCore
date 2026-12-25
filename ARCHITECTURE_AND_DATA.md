# ARCHITECTURE_AND_DATA.md — ארכיטקטורה ומודל נתונים (MECHANIX)

---

## 1. ארכיטקטורת שכבות

```text
UI Views & Components (src/views, src/components)
        │  קריאה והפעלת פעולות מאומתות בלבד
        ▼
State & Routing Context (src/store/MechanixContext.tsx)
        │  אימות הרשאות, אכיפת כללים, Hash Deep Linking (#eq/ID, #view/NAME)
        ▼
Pure Domain Logic (src/domain/*)
  ├── clock.ts              — שעון Asia/Jerusalem, diffDaysIso, isValidIsoDate
  ├── scheduleMath.ts       — תזמון קלנדרי אמיתי (Fixed Calendar / Floating)
  ├── permissions.ts        — מטריצת הרשאות ל-4 תפקידים (admin/manager/technician/viewer)
  ├── inspectionRules.ts    — ולידציית NA/חובה, תוצאת ביקורת, התאמת ציוד לתבנית
  ├── vendorCompliance.ts   — חלון התראה (45 יום ברירת מחדל), ולידציית אישורים ואימות
  ├── phoneUtils.ts         — זיהוי מספרי חיוג תקינים מול טקסט תיאום
  └── unscheduledReport.ts  — הפקת דוח הפריטים הלא-מתוזמנים לאישור מנהל
        │
        ▼
Storage, Auth & Backend Adapters (src/auth/*, src/storage/*)
  ├── auth/authProvider.ts         — AuthProvider, LocalDemoAuthProvider, AuditLogEntry (mechanix_2_auth_session_v1, mechanix_2_audit_log_v1)
  ├── storage/schema.ts            — CURRENT_SCHEMA_VERSION = 2, validateDomainState, hydrateDomainState
  ├── storage/localRepository.ts   — שמירה סינכרונית מאומתת, בידוד שחיתות, סנכרון טאבים, Export/Import JSON
  ├── storage/repositoryContract.ts— חוזה MechanixRepository אסינכרוני + LocalStorageRepository
  └── storage/httpRepository.ts    — HttpApiRepository (Bearer Auth + REST /api/v1/*) ו־createMechanixRepository
```

---

## 2. מודל ישויות SSOT (נתוני בסיס מאומתים)

| ישות | קבוע ב־`seedData.ts` | כמות | מפתח ראשי | הערות |
| --- | --- | ---: | --- | --- |
| משתמשים | `SEED_USERS` | 4 | `user_id` | מנהל תחום + 3 טכנאים (תמיכה מלאה ב־4 תפקידים ב־RBAC) |
| ציוד ומערכות | `SEED_EQUIPMENT` | 25 | `eq_id` | 4 קטגוריות; 23 מתוזמנים, 2 לא־מתוזמנים במכוון |
| תוכנית טיפולים | `SEED_SCHEDULES` | 28 | `sched_id` | `fixed_calendar` כברירת מחדל + תמיכה ב־`floating` |
| תבניות ביקורת | `SEED_TEMPLATES` | 15 | `template_id` | כל תבנית מסווגת ל־`single_equipment` או `fleet_round` |
| ארכיון ביקורות | `SEED_RECORDS` | 4 | `insp_id` | ממוין כרונולוגית יורד; הפרדת תוצאה מסטטוס חתימה |
| ספר תקלות | `SEED_FAULTS` | 27 | `fault_id` | כולל `parts` (חלקי חילוף) וקישור לספקים וציוד |
| ספקים ורגולציה | `SEED_VENDORS` | 25 | `vendor_id` | אישורים שנתיים עם חלון התראה 45 יום ואימות מפורש |
| מחלקות בית החולים | `SEED_DEPARTMENTS` | 18 | `dept_id` | אלפון מחלקות, אחיות אחראיות וציוד משויך |
| מודלי הדרכה | `SEED_SYSTEM_MODELS` | 3 | `model_id` | סימולטורי אוטוקלב, אוויר דחוס ומים חמים |

---

## 3. שכבת האחסון והתמדה (`localStorage`)

- **`mechanix_2_ssot_v1`** — נתוני הדומיין (`schemaVersion: 2`, `equipment`, `schedules`, `records`, `vendors`, `correctiveActions`, `rtsHistory`, `vendorAlertDays`).
- **`mechanix_2_ui_prefs_v1`** — העדפות ממשק מופרדות (`theme`, `currentUserId`) למניעת דריסת נתוני דומיין בשינוי מצב כהה/בהיר בלשונית מקבילה. ברירת המחדל היא Matte Graphite כהה; בחירה שמורה מוחלת ב־`index.html` לפני הציור הראשון.
- **`mechanix_2_corrupt_backup_<timestamp>`** — בידוד אוטומטי של JSON פגום או חלקי לפני טעינת נתוני בסיס, תוך הצגת התראת מערכת למשתמש.
- **שמירה סינכרונית מאומתת:** כל שינוי (`commitDomainUpdate`) נכתב ל־`localStorage` לפני עדכון ה־State וסגירת מודאלים; כשל `QuotaExceededError` משאיר את הטופס פתוח ומציג שגיאה ברורה.
- **סנכרון לשוניות:** האזנה לאירוע `window.storage` מעדכנת בזמן אמת לשוניות פתוחות באותו דפדפן.

---

## 4. פריטי ציוד שאינם מתוזמנים — החלטה תפעולית מאושרת (החלטה 6)

לאחר הטמעת לוח הטיפולים השנתי ואישור מנהל המערכת (`sch-13` עד `sch-28`, סה״כ 28 תוכניות טיפול), **2 פריטי ציוד בלבד** נשארים לא־מתוזמנים במכוון:

| מזהה ציוד | שם הציוד | קטגוריה | מיקום | סטטוס | תבנית משויכת | סיבת אי־תזמון |
| --- | --- | --- | --- | --- | --- | --- |
| `AC-DN-01` | אוטוקלב מרפאת שיניים — ילדים | עיקור וחיטוי | מרפאת שיניים | `active` | `autoclave-m` | תוכנית ניקוי עצמאית לפי התראה — לא נדרש טיפול מתוכנן |
| `AC-DN-02` | אוטוקלב מרפאת שיניים — מבוגרים | עיקור וחיטוי | מרפאת שיניים | `active` | `autoclave-m` | תוכנית ניקוי עצמאית לפי התראה — לא נדרש טיפול מתוכנן |

> **הערות נוספות לאחר אישור לוח הטיפולים:**
> - `ML-02` הוחזר לסטטוס `active` (תוקן מסטטוס הדמו `down`) ומתוזמן בדומה ל־`ML-03` (רבעוני + שנתי חברת יגב).
> - `AC-OR-01` (גיבוי חדר ניתוח) אינו נדרש לטיפול חודשי/רבעוני, אך עובר **ניקוי כימי שנתי** ו**ולידציה שנתית** לפי נוהל.
> - נוספה אמבטיית אולטרסוניק שלישית `US-RED-1` ("אמבטיית אולטרסוניק אדומה", דגם לעדכון); שלוש האמבטיות (`US-80-1`, `US-80-2`, `US-RED-1`) מתוזמנות לטיפול תלת־חודשי.
> - `ELV-MAIN` מתוזמן חצי־שנית לבודק מוסמך (`sch-25`), אך מקושר זמנית לתבנית `hoists` — יש להחליף לתבנית ייעודית למעליות בהמשך.
