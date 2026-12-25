# MECHANIX — פורטל אחזקה אלקטרו-מכנית (מרכז רפואי ברזילי)

**MECHANIX** הוא אב־טיפוס תפעולי אחוד (Single Source of Truth) לניהול ציוד אלקטרו-מכני, תוכנית טיפולים תקופתיים, טפסי ביקורת חתומים, משימות טיפול מתקן (Corrective Actions), אישורי ספקים, ספר תקלות, אלפון מחלקות ומרכז ידע אינטראקטיבי.

> **סטטוס נוכחי:** גרסת Frontend מקומית (Local-First) בשלבי הקשחה לקראת פיילוט. הנתונים נשמרים מקומית ב־`localStorage` עם הגנות תקינות, בידוד נתונים פגומים וגיבוי/שחזור JSON. אימות אמיתי ו־Backend מלא מתוכננים ל־Phase 10.

---

## טכנולוגיה ודרישות

- **React** 18.3 + **TypeScript** 5.6 (`strict: true`) + **Vite** 6
- **Icons:** `lucide-react` (ללא ספריות UI חיצוניות כבדות)
- **בדיקות ואיכות:** Vitest 5, Testing Library, jsdom, ESLint 10 (Flat Config)
- **כיווניות ושפה:** עברית מלאה (`lang="he" dir="rtl"`) עם תמיכה ב־Dark Mode (Matte Graphite, ברירת מחדל) וב־Light Mode (Cyber White LED)

---

## פקודות פיתוח ואימות

```bash
# התקנת תלויות
npm install

# שרת פיתוח מקומי (localhost:5173 בלבד)
npm run dev

# בדיקת טיפוסים מלאה
npm run typecheck

# בדיקות אוטומטיות (Vitest)
npm test

# בדיקת קוד (ESLint)
npm run lint

# בניית Production
npm run build
```

---

## מבנה הפרויקט

```text
src/
├── types/        # חוזי נתונים (domain.ts) והפרדת 6 תחומי האחריות
├── domain/       # לוגיקה עסקית טהורה (clock, scheduleMath, permissions, inspectionRules, vendorCompliance, phoneUtils, unscheduledReport)
├── storage/      # סכמת אחסון, ולידציה, בידוד שחיתות, סנכרון לשוניות וגיבוי JSON
├── store/        # MechanixContext — ניהול מצב אחוד ו-Hash Deep Linking
├── data/         # seedData.ts — נתוני בסיס מקושרים (SSOT)
├── components/   # ErrorBoundary, EquipmentCardDrawer, InspectionModal, NotificationBellDrawer, QrScannerModal, RadialGauge
├── views/        # 8 מסכי הליבה (Home, Schedule, Equipment, Inspections, Faults, Vendors, Departments, KnowledgeHub)
├── styles/       # theme.css — Design Tokens ורספונסיביות
└── test/         # חבילת בדיקות אוטומטיות (Integrity, Baseline, Business Logic, Persistence, Functional Fixes)
```

---

## תיעוד נלווה

- [`AGENTS.md`](./AGENTS.md) — כללי עבודה מחייבים, 10 ההחלטות העסקיות ומגבלות פיתוח.
- [`ARCHITECTURE_AND_DATA.md`](./ARCHITECTURE_AND_DATA.md) — ארכיטקטורה, מודל ישויות SSOT, שכבת האחסון ורשימת הציוד ללא תזמון. בנתוני האתחול יש שני פריטים לעומת 13 בהנחיות. שני האוטוקלבים במרפאת השיניים יישארו ללא תזמון בשלב זה. יתר הפער ממתין לבירור.
- [`DESIGN_TOKENS.md`](./DESIGN_TOKENS.md) — מפרט העיצוב המחייב, טוקנים סמנטיים ב־OKLCH, מצבי theme, צבעי תדירות, RTL/BiDi והדפסה.

---

## גיבוי ושחזור

- גיבוי בסיס מאומת (SHA-256) נשמר תחת `_backups/2026-12-24_1222_baseline/`.
- מתוך הממשק ניתן לייצא ולייבא גיבוי מלא של הנתונים המקומיים כקובץ JSON באמצעות כפתורי הגיבוי בסרגל העליון.

### גיבוי ושחזור בדמו

במחשב בחרו ״יוסי״ (מנהל מערכת) בתפריט המשתמשים. שמעון נשאר מנהל תחום. בחירת פרופיל מקומית אינה אימות זהות. אין להשתמש בה להגנה על נתוני אמת.
לפני שחזור או איפוס נשמר בדפדפן עותק אחד של המצב הקודם. אם השמירה נכשלת הפעולה מבוטלת. כדי לחזור למצב הקודם בחרו ״הורד עותק קודם״ ואז ״שחזר מגיבוי JSON״. שמרו קובץ חיצוני לפני מחיקת נתוני הדפדפן.
