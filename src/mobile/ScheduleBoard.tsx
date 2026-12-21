import { useEffect, useMemo, useState } from 'react';
import { getMobileIconSvg, type MobileIconName } from './mobileIcons';
import './scheduleBoard.css';

// ---------------------------------------------------------------------------
// Types, Constants & Metadata
// ---------------------------------------------------------------------------

type TreatmentType = 'monthly' | 'quarterly' | 'annual' | 'external';
type BoardView = 'monthly' | 'annual';

interface TypeMeta {
  key: TreatmentType;
  label: string;
  colorVar: string;
  bgVar: string;
  glowVar: string;
}

interface SystemItem {
  id: string;
  name: string;
  location: string;
  units: string;
}

interface TreatmentItem {
  id: string;
  systemId: string;
  systemName: string;
  location: string;
  units: string;
  year: number;
  month: number; // 0..11
  week: number; // 1..4
  type: TreatmentType;
  title: string;
  owner: string;
  notes: string;
  checklist: string[];
  completed: boolean;
}

const MONTHS_HE = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

const TYPE_META: Record<TreatmentType, TypeMeta> = {
  monthly: {
    key: 'monthly',
    label: 'טיפול חודשי',
    colorVar: 'var(--led-green)',
    bgVar: 'var(--led-green-soft)',
    glowVar: 'var(--led-green-glow)',
  },
  quarterly: {
    key: 'quarterly',
    label: 'טיפול רבעוני',
    colorVar: 'var(--led-orange)',
    bgVar: 'var(--led-orange-soft)',
    glowVar: 'var(--led-orange-glow)',
  },
  annual: {
    key: 'annual',
    label: 'טיפול שנתי',
    colorVar: 'var(--led-blue)',
    bgVar: 'var(--led-blue-soft)',
    glowVar: 'var(--led-blue-glow)',
  },
  external: {
    key: 'external',
    label: 'טיפול חיצוני',
    colorVar: 'var(--led-purple)',
    bgVar: 'var(--led-purple-soft)',
    glowVar: 'var(--led-purple-glow)',
  },
};

const TYPE_ORDER: TreatmentType[] = ['monthly', 'quarterly', 'annual', 'external'];

const SYSTEMS: SystemItem[] = [
  { id: 'autoclaves', name: 'אוטוקלבים', location: 'אספקה סטרילית', units: '3 יחידות 11, 12, 13' },
  { id: 'pumps', name: 'משאבות', location: 'גגות אשפוז B', units: 'משאבות סחרור' },
  { id: 'compressors', name: 'מדחסים', location: 'בית מדחסים ראשי', units: 'מדחסי אוויר בורגיים רפואיים' },
  { id: 'miele', name: 'Miele', location: 'אספקה סטרילית', units: 'מכונות שטיפה' },
  { id: 'elevators', name: 'מעליות', location: 'כלל ביה"ח', units: 'מעליות נוסעים' },
  {
    id: 'kitchen',
    name: 'ציוד מטבח',
    location: 'מטבח',
    units: "תנורים, סירים קיטור, מסועים, מדיחי תבניות, קוצצים, מיקסרים, קולפים, ג'קוזי",
  },
  { id: 'beds', name: 'מיטות', location: 'מחלקות פנימיות, כירורגיה וטיפול נמרץ', units: 'מיטות אשפוז חשמליות' },
  { id: 'lifts', name: 'מנופים', location: 'שיקום, אורתופדיה וסיעוד', units: 'מנופי הרמת אדם' },
  { id: 'terminals', name: 'טרמינלים', location: 'חדרי ניתוח ומחלקות קריטיות', units: 'עמדות וויסות גזים ואספקה' },
];

const TYPE_RANK: Record<TreatmentType, number> = {
  annual: 0,
  external: 1,
  quarterly: 2,
  monthly: 3,
};

function buildInitialTreatments(year: number): TreatmentItem[] {
  const items: TreatmentItem[] = [];
  let seq = 1;
  const push = (
    systemId: string,
    month: number,
    week: number,
    type: TreatmentType,
    title: string,
    owner: string,
    notes: string,
    checklist: string[],
  ) => {
    const sys = SYSTEMS.find((s) => s.id === systemId);
    items.push({
      id: `t-${year}-${seq++}`,
      systemId,
      systemName: sys ? sys.name : systemId,
      location: sys ? sys.location : '',
      units: sys ? sys.units : '',
      year,
      month,
      week,
      type,
      title,
      owner,
      notes,
      checklist,
      completed: month < 11 ? true : month === 11 && week < 3,
    });
  };

  for (let m = 0; m < 12; m++) {
    // אוטוקלבים
    if (m === 6) {
      push(
        'autoclaves',
        m,
        4,
        'annual',
        'טיפול שנתי וכיול חיישנים',
        'צוות אלקטרו-מכניקה',
        'כיול מדי לחץ וטמפרטורה, החלפת אטמי דלת ומלכודות קיטור.',
        ['בדיקת אטימות תא וואקום', 'כיול PT100 ומדי לחץ', 'בדיקת שסתומי ביטחון', 'הרצת מחזור Bowie-Dick'],
      );
    } else if (m === 2 || m === 5 || m === 8) {
      push(
        'autoclaves',
        m,
        4,
        'quarterly',
        'טיפול תלת-חודשי לאוטוקלבים',
        'צוות אלקטרו-מכניקה',
        'ניקוי מסנני קיטור, בדיקת מערכת ואקום ושסתומי כניסה.',
        ['ניקוי מסנני Y וקיטור', 'בדיקת משאבת ואקום', 'בדיקת מיקרוסוויץ׳ דלת', 'שטיפת אלקטרודות'],
      );
    } else {
      push(
        'autoclaves',
        m,
        4,
        'monthly',
        'טיפול חודשי מונע',
        'צוות אלקטרו-מכניקה',
        'בדיקה תקופתית של אוטוקלבים 11, 12 ו-13 כולל ניקוי אטמים.',
        ['ניקוי אטם דלת ותעלת ניקוז', 'בדיקת לחץ הזנת קיטור', 'סריקת יומן תקלות', 'בדיקת מדפסת תיעוד'],
      );
    }
    if (m === 10) {
      push(
        'autoclaves',
        m,
        2,
        'external',
        'ניקוי כימי יסודי (11/12/13)',
        'ספק חיצוני — אביטן שירותים',
        'ניקוי כימי להסרת משקעי אבנית בגופי חימום ובצנרת.',
        ['שטיפה כימית במחזור מבוקר', 'ניטרול ושטיפת מים מזוקקים', 'בדיקת דגימת מים'],
      );
    }
    if (m === 11) {
      push(
        'autoclaves',
        m,
        3,
        'external',
        'ולידציה שנתית 11/12/13',
        'מעבדה מוסמכת — טסטליין',
        'ביצוע ולידציה תרמית מלאה לפי תקן ISO 17665.',
        ['פריסת רשמי טמפרטורה', 'בדיקת חדירת קיטור', 'דוח אימות חתום'],
      );
    }

    // משאבות מים חמים
    push(
      'pumps',
      m,
      1,
      'monthly',
      'בדיקה חודשית — משאבות מים חמים',
      'צוות אלקטרו-מכניקה',
      'בדיקת ויברציה, נזילות באטם מכני, זרמי עבודה ולחצי יניקה/סניקה.',
      ['בדיקת לחצי עבודה (בר)', 'מדידת זרם מנוע', 'בדיקת אטם מכני ונזילות', 'החלפה אוטומטית בין משאבות'],
    );
    if (m === 5 || m === 11) {
      push(
        'pumps',
        m,
        3,
        'annual',
        'טיפול מערכת ואטמים שנתי',
        'צוות אלקטרו-מכניקה',
        'בדיקת מיסבים, שסתומי אל-חזור ויישור צירים (Alignment).',
        ['בדיקת חופש במיסבים', 'חיזוק ברגי בסיס', 'בדיקת שסתום אל-חזור'],
      );
    }

    // מדחסי אוויר
    push(
      'compressors',
      m,
      1,
      'monthly',
      'תחזוקה חודשית — מדחסי אוויר',
      'צוות אלקטרו-מכניקה',
      'בדיקת מפלס שמן, ניקוי מסנן יניקה ובדיקת מייבש אוויר.',
      ['מפלס שמן וצבעו', 'ניקוי ראדיאטור ומסנן אוויר', 'בדיקת נקודת טל במייבש', 'ניקוז קונדנסט'],
    );
    if (m === 9) {
      push(
        'compressors',
        m,
        2,
        'external',
        'החלפת מסנני קו וכיול ספק',
        'ספק חיצוני — קומפרסור טק',
        'שירות 4,000 שעות כולל החלפת מפריד שמן ושסתום לחץ מינימלי.',
        ['החלפת מפריד שמן', 'החלפת שמן סינתטי מלא', 'בדיקת איכות אוויר רפואי'],
      );
    }

    // Miele
    if (m === 8) {
      push(
        'miele',
        m,
        2,
        'annual',
        'טיפול שנתי וכיול מינונים',
        'צוות אלקטרו-מכניקה + יגב',
        'כיול משאבות מינון דטרגנט, בדיקת גופי חימום ובדיקת חיישני טמפרטורה.',
        ['כיול משאבות מינון', 'בדיקת חרירי זרועות שטיפה', 'אימות חיטוי תרמי A0'],
      );
    } else if (m === 2 || m === 5 || m === 11) {
      push(
        'miele',
        m,
        2,
        'quarterly',
        'טיפול תלת-חודשי — מכונות Miele',
        'צוות אלקטרו-מכניקה',
        'ניקוי מסנני משאבה, בדיקת אטמי דלת וכיוון מינון כימיקלים.',
        ['בדיקת סעפות וממטרות', 'שטיפת מסנני כניסה', 'בדיקת חיבורי מים רכים'],
      );
    }
    if (m === 11) {
      push(
        'miele',
        m,
        3,
        'monthly',
        'החלפת מסנני אוויר ויבוש',
        'צוות אלקטרו-מכניקה',
        'החלפת מסנני HEPA ומסננים גסים ביחידות הייבוש של Miele.',
        ['החלפת מסנן גס', 'בדיקת זרימת אוויר חם', 'איפוס מונה שעות'],
      );
    }

    // מעליות
    if (m === 1 || m === 7) {
      push(
        'elevators',
        m,
        3,
        'external',
        'בדיקת בטיחות — בודק מוסמך',
        'בודק מעליות מוסמך (חיצוני)',
        'בדיקת כשירות בטיחותית חצי-שנתית כנדרש בתקן למעליות בית חולים.',
        ['בדיקת מערכת חירום ואינטרקום', 'בדיקת כבלים ומעצור ביטחון', 'חתימה על תעודת תסקיר'],
      );
    }
    if (m === 11) {
      push(
        'elevators',
        m,
        2,
        'monthly',
        'ביקורת לוח פיקוד ודלתות',
        'צוות אלקטרו-מכניקה',
        'בדיקה מונעת של מרווחי סף, תאי פוטו ותאורת חירום.',
        ['בדיקת פוטוצל דלתות', 'בדיקת מצברי חירום', 'בדיקת לחצן אזעקה'],
      );
    }

    // ציוד מטבח
    if (m === 2 || m === 5 || m === 8 || m === 11) {
      push(
        'kitchen',
        m,
        2,
        'quarterly',
        'טיפול תלת-חודשי — ציוד מטבח',
        'צוות אלקטרו-מכניקה',
        'בדיקת תנורים, סירים מקורים, מדיחי כלים מוסדיים ומערכות חימום.',
        ['בדיקת גופי חימום ותרמוסטטים', 'ניקוי מסנני מרכך מים', 'בדיקת אטמי דלת תנורים', 'בדיקת לוח חשמל מוגן מים'],
      );
    }

    // מיטות חשמליות
    if (m === 2 || m === 5 || m === 8 || m === 11) {
      push(
        'beds',
        m,
        2,
        'quarterly',
        'ביקורת תלת-חודשית — מיטות חשמליות',
        'צוות אלקטרו-מכניקה',
        'בדיקת מנועי הרמה, שלטים, מעקות, גלגלים ובולמי זעזועים.',
        ['בדיקת בידוד חשמלי וכבלי הזנה', 'בדיקת מנגנון נעילת גלגלים', 'בדיקת כפתור CPR מהיר', 'בדיקת שלט מטופל ואחות'],
      );
    }

    // מנופי הרמת אדם
    const liftWeek = m === 0 ? 3 : m === 1 ? 4 : m >= 9 ? 4 : 2;
    push(
      'lifts',
      m,
      liftWeek,
      'monthly',
      'טיפול חודשי — מנופי הרמת אדם',
      'צוות אלקטרו-מכניקה',
      'בדיקת מצברים, זרוע הרמה, רצועות ותקינות לחצן עצירת חירום.',
      ['טעינה ומתח מצברים', 'בדיקת אבטחת וו תלייה', 'בדיקת הורדת חירום מכנית'],
    );
    if (m === 5 || m === 11) {
      push(
        'lifts',
        m,
        4,
        'external',
        'תסקיר בודק הרמה מוסמך',
        'מהנדס בודק חיצוני',
        'בדיקת עומס ובטיחות שנתית/חצי-שנתית למנופי הרמת חולה.',
        ['בדיקת עומס עבודה בטוח (SWL)', 'בדיקת מנגנוני נעילה', 'הנפקת תסקיר רשמי'],
      );
    }

    // טרמינלים
    if (m === 2 || m === 5 || m === 8 || m === 11) {
      push(
        'terminals',
        m,
        4,
        'quarterly',
        'טיפול תלת-חודשי — טרמינלים',
        'צוות אלקטרו-מכניקה',
        'בדיקת לחצי קו, חיבורי חשמל רפואי, שקעים מהירים וויזואל.',
        ['בדיקת אטימות שקעים מהירים', 'בדיקת לחץ עבודה תקין', 'בדיקת שקעי חשמל אדומים', 'סימון ותיוג מעודכן'],
      );
    }
    if (m === 10) {
      push(
        'terminals',
        m,
        4,
        'annual',
        'בדיקת כיול שנתית לטרמינלים',
        'צוות אלקטרו-מכניקה',
        'כיול ווסתי לחץ ומדי ספיקה בחדרי הניתוח והאשפוז.',
        ['כיול מדי לחץ', 'בדיקת אזעקות אזוריות', 'רישום דוח כיול'],
      );
    }
  }

  return items;
}

function MxIcon({
  name,
  size = 16,
  className = '',
  ariaLabel,
}: {
  name: MobileIconName;
  size?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const html = useMemo(() => getMobileIconSvg(name, size), [name, size]);
  return (
    <span
      className={`mx-icon-svg ${className}`.trim()}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function ScheduleBoard() {
  const [today] = useState(() => new Date());
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentWeek = Math.min(4, Math.ceil(today.getDate() / 7));

  const [view, setView] = useState<BoardView>('monthly');
  const [activeYear, setActiveYear] = useState(currentYear);
  const [activeMonth, setActiveMonth] = useState(currentMonth);
  const [typeFilter, setTypeFilter] = useState<TreatmentType | null>(null);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState<string | null>(null);
  const [treatments, setTreatments] = useState<TreatmentItem[]>(() => buildInitialTreatments(currentYear));
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handlePrevMonth = () => {
    if (activeMonth === 0) {
      const nextY = activeYear - 1;
      setActiveYear(nextY);
      setActiveMonth(11);
      setTreatments((prev) =>
        prev.some((x) => x.year === nextY) ? prev : [...prev, ...buildInitialTreatments(nextY)],
      );
    } else {
      setActiveMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (activeMonth === 11) {
      const nextY = activeYear + 1;
      setActiveYear(nextY);
      setActiveMonth(0);
      setTreatments((prev) =>
        prev.some((x) => x.year === nextY) ? prev : [...prev, ...buildInitialTreatments(nextY)],
      );
    } else {
      setActiveMonth((m) => m + 1);
    }
  };

  const handleGoCurrentMonth = () => {
    setActiveYear(currentYear);
    setActiveMonth(currentMonth);
  };

  const isViewingCurrentMonth = activeYear === currentYear && activeMonth === currentMonth;

  const yearTreatments = useMemo(
    () => treatments.filter((t) => t.year === activeYear && (!typeFilter || t.type === typeFilter)),
    [treatments, activeYear, typeFilter],
  );

  const monthWeeks = useMemo(() => {
    const groups: Record<number, TreatmentItem[]> = { 1: [], 2: [], 3: [], 4: [] };
    yearTreatments
      .filter((t) => t.month === activeMonth)
      .forEach((t) => {
        const w = Math.min(4, Math.max(1, t.week));
        groups[w].push(t);
      });
    [1, 2, 3, 4].forEach((w) => {
      groups[w].sort(
        (a, b) => TYPE_RANK[a.type] - TYPE_RANK[b.type] || a.systemName.localeCompare(b.systemName, 'he'),
      );
    });
    return groups;
  }, [yearTreatments, activeMonth]);

  const annualMatrix = useMemo(() => {
    const map: Record<string, TreatmentItem[][]> = {};
    SYSTEMS.forEach((s) => {
      map[s.id] = Array.from({ length: 12 }, () => []);
    });
    yearTreatments.forEach((t) => {
      if (map[t.systemId]) {
        map[t.systemId][t.month].push(t);
      }
    });
    return map;
  }, [yearTreatments]);

  const monthTotalCount =
    monthWeeks[1].length + monthWeeks[2].length + monthWeeks[3].length + monthWeeks[4].length;

  const selectedTreatment = useMemo(
    () => treatments.find((t) => t.id === selectedTreatmentId) || null,
    [treatments, selectedTreatmentId],
  );

  const toggleTreatmentComplete = (id: string) => {
    const item = treatments.find((t) => t.id === id);
    setTreatments((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
    if (item) {
      showToast(
        !item.completed
          ? `הטיפול "${item.systemName}" סומן כהושלם`
          : `הטיפול "${item.systemName}" הוחזר לממתין`,
      );
    }
  };

  const toggleChecklistStep = (treatmentId: string, idx: number) => {
    const key = `${treatmentId}:${idx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleLegendFilter = (key: TreatmentType) => {
    setTypeFilter((prev) => (prev === key ? null : key));
  };

  return (
    <div className="mx-root" dir="rtl">
      <div className="mx-main">
        {/* Page Header Row: Title + Single View Switcher */}
        <section className="mx-page-head">
          <div className="mx-title-block">
            <h1 className="mx-title">לוח טיפולים</h1>
            <span className="mx-subtitle">
              {view === 'monthly'
                ? `${monthTotalCount} טיפולים מתוכננים ל${MONTHS_HE[activeMonth]} ${activeYear}`
                : `מפת תחזוקה שנתית · ${activeYear}`}
            </span>
          </div>

          <div className="mx-view-switcher" role="tablist" aria-label="בחירת תצוגת לוח טיפולים">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'monthly'}
              className={`mx-switch-btn ${view === 'monthly' ? 'is-active' : ''}`}
              onClick={() => setView('monthly')}
            >
              <MxIcon name="LayoutGrid" size={15} />
              <span>לוח טיפולים חודשי</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'annual'}
              className={`mx-switch-btn ${view === 'annual' ? 'is-active' : ''}`}
              onClick={() => setView('annual')}
            >
              <MxIcon name="Grid3x3" size={15} />
              <span>מפת טיפולים שנתית</span>
            </button>
          </div>
        </section>

        {/* Shared Minimal Legend Strip */}
        <div className="mx-legend-bar" aria-label="מקרא סוגי טיפולים">
          {TYPE_ORDER.map((key) => {
            const meta = TYPE_META[key];
            const isFiltered = typeFilter === key;
            const isDimmed = typeFilter !== null && typeFilter !== key;
            return (
              <button
                key={key}
                type="button"
                className={`mx-legend-item ${isFiltered ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                onClick={() => toggleLegendFilter(key)}
                title={isFiltered ? 'הצג את כל הטיפולים' : `סנן לפי ${meta.label}`}
              >
                <span
                  className="mx-led-dot"
                  style={{
                    backgroundColor: meta.colorVar,
                    boxShadow: meta.glowVar,
                  }}
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
          {typeFilter && (
            <button type="button" className="mx-legend-reset" onClick={() => setTypeFilter(null)}>
              נקה סינון
            </button>
          )}
        </div>

        {/* ================= VIEW 1: MONTHLY BOARD ================= */}
        {view === 'monthly' && (
          <section className="mx-board" aria-label="לוח טיפולים חודשי">
            <div className="mx-board-head">
              <div className="mx-head-side">
                {!isViewingCurrentMonth ? (
                  <button type="button" className="mx-today-btn" onClick={handleGoCurrentMonth}>
                    <MxIcon name="RotateCcw" size={14} />
                    <span>חודש נוכחי</span>
                  </button>
                ) : (
                  <span className="mx-current-pill">
                    <span className="mx-current-led" />
                    החודש הנוכחי
                  </span>
                )}
              </div>

              <div className="mx-month-nav">
                <button
                  type="button"
                  className="mx-nav-arrow"
                  onClick={handlePrevMonth}
                  aria-label="חודש קודם"
                >
                  <MxIcon name="ChevronRight" size={18} />
                </button>
                <div className="mx-month-label">
                  <span className="mx-month-name">{MONTHS_HE[activeMonth]}</span>
                  <span className="mx-month-year" dir="ltr">
                    {activeYear}
                  </span>
                </div>
                <button
                  type="button"
                  className="mx-nav-arrow"
                  onClick={handleNextMonth}
                  aria-label="חודש הבא"
                >
                  <MxIcon name="ChevronLeft" size={18} />
                </button>
              </div>

              <div className="mx-head-side mx-head-meta">
                <MxIcon name="CalendarDays" size={15} />
                <span>4 שבועות</span>
              </div>
            </div>

            <div className="mx-weeks-grid">
              {[1, 2, 3, 4].map((weekNum) => {
                const isCurrentWeek = isViewingCurrentMonth && weekNum === currentWeek;
                const items = monthWeeks[weekNum];
                return (
                  <div
                    key={weekNum}
                    className={`mx-week-col ${isCurrentWeek ? 'is-current-week' : ''}`}
                  >
                    <div className="mx-week-header">
                      <span className="mx-week-num" dir="ltr" aria-label={`שבוע ${weekNum}`}>
                        {weekNum}
                      </span>
                      {isCurrentWeek ? (
                        <span className="mx-week-now">נוכחי</span>
                      ) : (
                        <span className="mx-week-now-spacer" aria-hidden="true" />
                      )}
                    </div>

                    <div className="mx-week-list">
                      {items.length === 0 ? (
                        <div className="mx-week-empty">אין טיפולים מתוכננים</div>
                      ) : (
                        items.map((item) => {
                          const meta = TYPE_META[item.type];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className={`mx-event-row ${item.completed ? 'is-done' : ''}`}
                              onClick={() => setSelectedTreatmentId(item.id)}
                            >
                              <span
                                className="mx-led-dot"
                                style={{
                                  backgroundColor: meta.colorVar,
                                  boxShadow: meta.glowVar,
                                }}
                              />
                              <span className="mx-event-system">{item.systemName}</span>
                              {item.completed && (
                                <MxIcon
                                  name="CircleCheck"
                                  size={14}
                                  className="mx-event-check"
                                  ariaLabel="הושלם"
                                />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= VIEW 2: ANNUAL MAP ================= */}
        {view === 'annual' && (
          <section className="mx-board mx-annual-board" aria-label="מפת טיפולים שנתית">
            <div className="mx-board-head mx-annual-head">
              <div className="mx-month-label mx-year-only">
                <span className="mx-month-name">שנת</span>
                <span className="mx-month-year" dir="ltr">
                  {activeYear}
                </span>
              </div>
            </div>

            <div className="mx-annual-scroll">
              <table className="mx-annual-table">
                <thead>
                  <tr>
                    <th className="mx-col-system mx-sticky-corner">מערכת</th>
                    {MONTHS_HE.map((mLabel, mIdx) => {
                      const isCur = activeYear === currentYear && mIdx === currentMonth;
                      return (
                        <th
                          key={mLabel}
                          scope="col"
                          className={`mx-col-month ${isCur ? 'is-current-col' : ''}`}
                        >
                          <span className="mx-th-month">
                            <span>{mLabel}</span>
                            {isCur && <span className="mx-th-led" aria-hidden="true" />}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {SYSTEMS.map((sys) => (
                    <tr key={sys.id}>
                      <th scope="row" className="mx-col-system mx-sticky-col">
                        <span className="mx-sys-name">{sys.name}</span>
                      </th>
                      {MONTHS_HE.map((mLabel, mIdx) => {
                        const isCur = activeYear === currentYear && mIdx === currentMonth;
                        const cellItems = annualMatrix[sys.id][mIdx] || [];
                        return (
                          <td key={mLabel} className={`mx-cell ${isCur ? 'is-current-col' : ''}`}>
                            {cellItems.length > 0 ? (
                              <div className="mx-dot-cluster">
                                {cellItems.map((it) => {
                                  const meta = TYPE_META[it.type];
                                  return (
                                    <button
                                      key={it.id}
                                      type="button"
                                      className={`mx-matrix-dot-btn ${it.completed ? 'is-done' : ''}`}
                                      onClick={() => setSelectedTreatmentId(it.id)}
                                      title={`${it.systemName} · ${meta.label} (שבוע ${it.week})`}
                                      aria-label={`${it.systemName}, ${MONTHS_HE[mIdx]}, שבוע ${it.week}, ${meta.label}`}
                                    >
                                      <span
                                        className="mx-matrix-dot"
                                        style={{
                                          backgroundColor: meta.colorVar,
                                          boxShadow: meta.glowVar,
                                        }}
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className="mx-cell-dash" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Treatment Details Modal */}
      {selectedTreatment && (
        <div
          className="mx-modal-backdrop"
          onClick={() => setSelectedTreatmentId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mx-modal-title"
        >
          <div className="mx-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mx-modal-top">
              <div className="mx-modal-badge-row">
                <span
                  className="mx-modal-type-pill"
                  style={{
                    color: TYPE_META[selectedTreatment.type].colorVar,
                    backgroundColor: TYPE_META[selectedTreatment.type].bgVar,
                    borderColor: TYPE_META[selectedTreatment.type].colorVar,
                  }}
                >
                  <span
                    className="mx-led-dot"
                    style={{
                      backgroundColor: TYPE_META[selectedTreatment.type].colorVar,
                      boxShadow: TYPE_META[selectedTreatment.type].glowVar,
                    }}
                  />
                  {TYPE_META[selectedTreatment.type].label}
                </span>
                <span className={`mx-status-chip ${selectedTreatment.completed ? 'is-done' : ''}`}>
                  {selectedTreatment.completed ? 'הושלם' : 'מתוכנן'}
                </span>
              </div>
              <button
                type="button"
                className="mx-icon-btn"
                onClick={() => setSelectedTreatmentId(null)}
                aria-label="סגור חלונית"
              >
                <MxIcon name="X" size={18} />
              </button>
            </div>

            <div className="mx-modal-heading">
              <h2 id="mx-modal-title">{selectedTreatment.systemName}</h2>
              <p>{selectedTreatment.title}</p>
            </div>

            <div className="mx-detail-grid">
              <div className="mx-detail-item">
                <MxIcon name="Clock" size={15} className="mx-detail-icon" />
                <div>
                  <span className="mx-detail-label">מועד משוער</span>
                  <span className="mx-detail-value">
                    שבוע <span dir="ltr">{selectedTreatment.week}</span> ·{' '}
                    {MONTHS_HE[selectedTreatment.month]}{' '}
                    <span dir="ltr">{selectedTreatment.year}</span>
                  </span>
                </div>
              </div>
              <div className="mx-detail-item">
                <MxIcon name="Building2" size={15} className="mx-detail-icon" />
                <div>
                  <span className="mx-detail-label">מיקום</span>
                  <span className="mx-detail-value">{selectedTreatment.location}</span>
                </div>
              </div>
              <div className="mx-detail-item">
                <MxIcon name="Wrench" size={15} className="mx-detail-icon" />
                <div>
                  <span className="mx-detail-label">גורם מבצע</span>
                  <span className="mx-detail-value">{selectedTreatment.owner}</span>
                </div>
              </div>
              <div className="mx-detail-item">
                <MxIcon name="ShieldCheck" size={15} className="mx-detail-icon" />
                <div>
                  <span className="mx-detail-label">היקף</span>
                  <span className="mx-detail-value">{selectedTreatment.units}</span>
                </div>
              </div>
            </div>

            {selectedTreatment.notes && (
              <div className="mx-modal-notes">
                <MxIcon name="FileText" size={14} className="mx-detail-icon" />
                <p>{selectedTreatment.notes}</p>
              </div>
            )}

            {selectedTreatment.checklist.length > 0 && (
              <div className="mx-checklist">
                <div className="mx-checklist-title">סעיפי ביצוע עיקריים</div>
                <div className="mx-checklist-list">
                  {selectedTreatment.checklist.map((step, idx) => {
                    const checked =
                      selectedTreatment.completed ||
                      Boolean(checkedSteps[`${selectedTreatment.id}:${idx}`]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`mx-check-row ${checked ? 'is-checked' : ''}`}
                        onClick={() => toggleChecklistStep(selectedTreatment.id, idx)}
                      >
                        <span className="mx-checkbox">
                          {checked && <MxIcon name="CircleCheck" size={13} />}
                        </span>
                        <span>{step}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mx-modal-actions">
              <button
                type="button"
                className={`mx-primary-btn ${selectedTreatment.completed ? 'is-secondary' : ''}`}
                onClick={() => toggleTreatmentComplete(selectedTreatment.id)}
              >
                <MxIcon name="CircleCheck" size={16} />
                <span>
                  {selectedTreatment.completed ? 'החזר לסטטוס ממתין' : 'סמן טיפול כהושלם'}
                </span>
              </button>
              <button
                type="button"
                className="mx-ghost-btn"
                onClick={() => setSelectedTreatmentId(null)}
              >
                סגור
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="mx-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
