import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  FileText,
  Plus,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
  ruleKey?: string;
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
  requiresCoordination?: boolean;
  intervalLabel?: string;
}

interface RollingExternalRule {
  key: string;
  systemId: string;
  title: string;
  owner: string;
  intervalMonths: number;
  defaultYear: number;
  defaultMonth: number; // 0..11
  week: number;
  notes: string;
  checklist: string[];
  requiresCoordination?: boolean;
}

interface VariableCompressorService {
  year: number | null;
  month: number | null; // 0..11
  week: number;
  tier: '4000' | '8000';
  currentHours: string;
  note: string;
}

interface CustomTreatment {
  id: string;
  systemId: string;
  year: number;
  month: number; // 0..11
  week: number; // 1..4
  type: TreatmentType;
}

interface StoredScheduleState {
  completedMap: Record<string, boolean>;
  checkedSteps: Record<string, boolean>;
  itemNotes: Record<string, string>;
  rollingAnchors: Record<string, { year: number; month: number }>;
  dayOverrides?: Record<string, number>;
  compressorService: VariableCompressorService;
  customTreatments: CustomTreatment[];
}

const STORAGE_KEY = 'electrocore_schedule_state_v1';
const MIN_YEAR = 2026;
const MAX_YEAR = 2036;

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
  { id: 'pumps', name: 'משאבות', location: 'גגות אשפוז B', units: 'משאבות סחרור מים חמים' },
  { id: 'compressors', name: 'מדחסים', location: 'בית מדחסים ראשי', units: 'מדחסי אוויר בורגיים רפואיים' },
  { id: 'miele', name: 'Miele', location: 'אספקה סטרילית', units: 'מכונות שטיפה' },
  { id: 'elevators', name: 'מעליות', location: 'כלל ביה"ח', units: 'מעליות נוסעים' },
  {
    id: 'kitchen',
    name: 'ציוד מטבח',
    location: 'מטבח',
    units: "מיקסרים, תנורים, מדיח חלבי/בשרי, מסוע חלבי, פס חלוקה, קיצוץ/קילוף ירקות",
  },
  { id: 'beds', name: 'מיטות', location: 'מחלקות פנימיות, כירורגיה וטיפול נמרץ', units: 'מיטות אשפוז חשמליות' },
  { id: 'lifts', name: 'מנופים', location: 'שיקום, אורתופדיה וסיעוד', units: 'מנופי הרמת אדם' },
  { id: 'terminals', name: 'טרמינלים', location: 'חדרי ניתוח ומחלקות קריטיות', units: 'חימום/קירור ובקרת שעות עבודה' },
];

// Rolling external intervals calculated forward across 2026..2036 from configurable anchor dates
const ROLLING_EXTERNAL_RULES: RollingExternalRule[] = [
  {
    key: 'ac-validation',
    systemId: 'autoclaves',
    title: 'ולידציה תרמית (11/12/13)',
    owner: 'PK LABS',
    intervalMonths: 14,
    defaultYear: 2026,
    defaultMonth: 11, // דצמבר
    week: 3,
    notes: 'ביצוע ולידציה מחזורית כל 14 חודשים ע"י PK LABS (יש לתאם מועד מראש).',
    checklist: ['פריסת רשמי טמפרטורה', 'בדיקת חדירת קיטור', 'דוח ולידציה חתום'],
    requiresCoordination: true,
  },
  {
    key: 'ac-chemical',
    systemId: 'autoclaves',
    title: 'ניקוי כימי יסודי (11/12/13)',
    owner: 'יניר כימיה',
    intervalMonths: 12,
    defaultYear: 2026,
    defaultMonth: 10, // נובמבר
    week: 2,
    notes: 'ניקוי כימי להסרת משקעי אבנית בגופי חימום ובצנרת ע"י יניר כימיה כל 12 חודשים.',
    checklist: ['שטיפה כימית במחזור מבוקר', 'ניטרול ושטיפת מים מזוקקים', 'בדיקת דגימת מים'],
  },
  {
    key: 'ac-treitel',
    systemId: 'autoclaves',
    title: 'החלפת מסנני מים בעמודות זליון',
    owner: 'טרייטל',
    intervalMonths: 14,
    defaultYear: 2026,
    defaultMonth: 11, // דצמבר
    week: 2,
    notes: 'החלפת מסנני מים בעמודות זליון (מע\' טיפול במים) ע"י טרייטל כל 14 חודשים.',
    checklist: ['החלפת סנני מים בעמודות זליון', 'בדיקת מוליכות ואיכות מים', 'אישור שירות מטרייטל'],
    requiresCoordination: true,
  },
  {
    key: 'ac-safety',
    systemId: 'autoclaves',
    title: 'בדיקת בטיחות — מהנדס בודק',
    owner: 'מהנדס בודק',
    intervalMonths: 14,
    defaultYear: 2026,
    defaultMonth: 11, // דצמבר
    week: 1,
    notes: 'בדיקת בטיחות כלי לחץ ע"י מהנדס בודק מוסמך כל 14 חודשים (דורש תיאום).',
    checklist: ['בדיקת שסתומי ביטחון', 'בדיקת לחץ ותסקיר כלי לחץ', 'חתימה על תעודת בודק'],
    requiresCoordination: true,
  },
  {
    key: 'comp-safety',
    systemId: 'compressors',
    title: 'בדיקת בטיחות — מהנדס בודק',
    owner: 'מהנדס בודק',
    intervalMonths: 26,
    defaultYear: 2026,
    defaultMonth: 1, // פברואר
    week: 2,
    notes: 'בדיקת בטיחות תקופתית למדחסי אוויר ומכלי אגירה כל 26 חודשים ע"י מהנדס בודק.',
    checklist: ['בדיקת מיכל לחץ ושסתומי פריקה', 'אימות בדיקות תקניות', 'הנפקת תסקיר מוסמך'],
    requiresCoordination: true,
  },
  {
    key: 'miele-yagev',
    systemId: 'miele',
    title: 'טיפול מונע שנתי חיצוני',
    owner: 'חברת יגב',
    intervalMonths: 12,
    defaultYear: 2026,
    defaultMonth: 8, // ספטמבר
    week: 2,
    notes: 'טיפול מונע חיצוני למכונות שטיפה Miele ע"י חברת יגב כל 12 חודשים.',
    checklist: ['כיול משאבות מינון', 'בדיקת חרירים ושסתומים', 'אימות חיטוי תרמי A0'],
  },
  {
    key: 'elev-monthly',
    systemId: 'elevators',
    title: 'בדיקת תקינות חודשית — טכנאי מוסמך',
    owner: 'טכנאי מעליות מוסמך',
    intervalMonths: 1,
    defaultYear: 2026,
    defaultMonth: 0,
    week: 2,
    notes: 'בדיקת תקינות חודשית ע"י טכנאי מוסמך (מרווחי סף, תאי פוטו, לוח פיקוד ותאורת חירום).',
    checklist: ['בדיקת פוטוצל דלתות', 'בדיקת מצברי חירום', 'בדיקת לחצן אזעקה ואינטרקום'],
  },
  {
    key: 'elev-safety',
    systemId: 'elevators',
    title: 'בדיקת בטיחות חצי-שנתית',
    owner: 'מהנדס בודק',
    intervalMonths: 6,
    defaultYear: 2026,
    defaultMonth: 1, // פברואר ואוגוסט
    week: 3,
    notes: 'בדיקת בטיחות חצי-שנתית ע"י מהנדס בודק מוסמך למעליות ביה"ח.',
    checklist: ['בדיקת מערכת חירום ואינטרקום', 'בדיקת כבלים ומעצור ביטחון', 'חתימה על תעודת תסקיר'],
    requiresCoordination: true,
  },
  {
    key: 'lifts-safety',
    systemId: 'lifts',
    title: 'בדיקת בטיחות שנתית',
    owner: 'מהנדס בודק',
    intervalMonths: 12,
    defaultYear: 2026,
    defaultMonth: 5, // יוני
    week: 4,
    notes: 'בדיקת בטיחות ותסקיר עומס שנתי למנופי הרמת אדם ע"י מהנדס בודק.',
    checklist: ['בדיקת עומס עבודה בטוח (SWL)', 'בדיקת מנגנוני נעילה', 'הנפקת תסקיר רשמי'],
    requiresCoordination: true,
  },
  {
    key: 'kitchen-safety',
    systemId: 'kitchen',
    title: 'בדיקת בטיחות שנתית',
    owner: 'מהנדס בודק',
    intervalMonths: 12,
    defaultYear: 2026,
    defaultMonth: 5, // יוני
    week: 3,
    notes: 'בדיקת בטיחות שנתית לציוד מטבח ע"י מהנדס בודק כל 12 חודשים.',
    checklist: ['בדיקת בטיחות חשמל/לחץ', 'אישור תקינות מתקני מטבח', 'דוח בדיקה חתום'],
    requiresCoordination: true,
  },
];

const DEFAULT_COMPRESSOR_SERVICE: VariableCompressorService = {
  year: null,
  month: null,
  week: 2,
  tier: '4000',
  currentHours: '',
  note: 'מתוזמן לפי שעות עבודה בפועל — יש לתאם מול אוטומציה ירוחם.',
};

const TYPE_RANK: Record<TreatmentType, number> = {
  annual: 0,
  external: 1,
  quarterly: 2,
  monthly: 3,
};

function loadScheduleState(): StoredScheduleState {
  const empty: StoredScheduleState = {
    completedMap: {},
    checkedSteps: {},
    itemNotes: {},
    rollingAnchors: {},
    dayOverrides: {},
    compressorService: DEFAULT_COMPRESSOR_SERVICE,
    customTreatments: [],
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StoredScheduleState>;
    return {
      completedMap: parsed.completedMap || {},
      checkedSteps: parsed.checkedSteps || {},
      itemNotes: parsed.itemNotes || {},
      rollingAnchors: parsed.rollingAnchors || {},
      dayOverrides: parsed.dayOverrides || {},
      compressorService: {
        ...DEFAULT_COMPRESSOR_SERVICE,
        ...(parsed.compressorService || {}),
      },
      customTreatments: Array.isArray(parsed.customTreatments) ? parsed.customTreatments : [],
    };
  } catch {
    return empty;
  }
}

function saveScheduleState(next: StoredScheduleState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function buildAllTreatments(
  rollingAnchors: Record<string, { year: number; month: number }>,
  compressorService: VariableCompressorService,
  completedMap: Record<string, boolean>,
  customTreatments: CustomTreatment[],
): TreatmentItem[] {
  const items: TreatmentItem[] = [];

  const push = (
    id: string,
    systemId: string,
    year: number,
    month: number,
    week: number,
    type: TreatmentType,
    title: string,
    owner: string,
    notes: string,
    checklist: string[],
    extra?: { ruleKey?: string; requiresCoordination?: boolean; intervalLabel?: string },
  ) => {
    const sys = SYSTEMS.find((s) => s.id === systemId);
    items.push({
      id,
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
      completed: Boolean(completedMap[id]),
      ...extra,
    });
  };

  // 1) Internal recurring schedules (monthly / quarterly / annual) for every year 2026..2036
  for (let year = MIN_YEAR; year <= MAX_YEAR; year++) {
    for (let m = 0; m < 12; m++) {
      // אוטוקלבים
      if (m === 6) {
        push(
          `ac-annual-${year}-${m}`,
          'autoclaves',
          year,
          m,
          4,
          'annual',
          'טיפול שנתי פנימי',
          'צוות אלקטרו-מכניקה',
          'החלפת פילטר אוויר, ניקוז מים ממחולל הקיטור וניקוי אלקטרודות.',
          ['החלפת פילטר אוויר', 'ניקוז מים ממחולל הקיטור', 'ניקוי אלקטרודות'],
          { intervalLabel: 'כל 12 חודשים' },
        );
      } else if (m === 2 || m === 5 || m === 8) {
        push(
          `ac-q-${year}-${m}`,
          'autoclaves',
          year,
          m,
          4,
          'quarterly',
          'טיפול תלת-חודשי לאוטוקלבים',
          'צוות אלקטרו-מכניקה',
          'ניקוי מסנני מים בקווי הצנרת בזמן שהאוטוקלב אינו פועל ובדיקת חיבורי צנרת.',
          ['ניקוי מסנני המים בקווי הצנרת', 'בדיקת חיבורי צנרת והידוק למניעת דליפות'],
          { intervalLabel: 'כל 3 חודשים' },
        );
      } else {
        push(
          `ac-m-${year}-${m}`,
          'autoclaves',
          year,
          m,
          4,
          'monthly',
          'טיפול חודשי מונע',
          'צוות אלקטרו-מכניקה',
          'בדיקת שסתום ביטחון ושימון צירים ופיני הדלת באוטוקלבים 11, 12 ו-13.',
          ['הרמת ידית שסתום הבטיחות לפריקה', 'טיפות שמן סיכה על צירים ופיני הדלת'],
          { intervalLabel: 'חודשי' },
        );
      }

      // משאבות מים חמים
      push(
        `pumps-m-${year}-${m}`,
        'pumps',
        year,
        m,
        1,
        'monthly',
        'בדיקה חודשית — משאבות מים חמים',
        'צוות אלקטרו-מכניקה',
        'בדיקת נזילות מים מהמשאבה, שימון ברזים, בדיקת מנומטר וניקוי סנן.',
        [
          'בדיקת נזילות מים מהמשאבה',
          'שמן סיכה על הברזים ופתיחה/סגירה לפני ואחרי',
          'בדיקת תקינות מנומטר',
          'ניקוי סנן בקו מים (אם קיים)',
        ],
        { intervalLabel: 'חודשי' },
      );

      // מדחסי אוויר — טיפול חודשי פנימי (ירוק)
      push(
        `comp-m-${year}-${m}`,
        'compressors',
        year,
        m,
        1,
        'monthly',
        'תחזוקה חודשית — מדחסי אוויר',
        'צוות אלקטרו-מכניקה',
        'הידוק חיבורי צנרת, ניקוי צלעות מעבה ומסנן אוויר ורישום שעות עבודה/דחיסה (לבקרת 4000/8000 שעות).',
        [
          'בדיקת חיבורי הצנרת והידוק למניעת דליפות',
          'ניקוי צלעות המעבה ומסנן האוויר',
          'רישום שעות עבודה / דחיסה',
        ],
        { intervalLabel: 'חודשי' },
      );

      // מכונות שטיפה Miele — תלת חודשי (כתום) + שנתי פנימי נפרד (כחול)
      if (m === 2 || m === 5 || m === 8 || m === 11) {
        push(
          `miele-q-${year}-${m}`,
          'miele',
          year,
          m,
          2,
          'quarterly',
          'טיפול תלת-חודשי — החלפת מסנן מים',
          'צוות אלקטרו-מכניקה',
          'החלפת מסנן מים ובדיקת תקינות בסיסית במכונות שטיפה Miele.',
          ['החלפת מסנן מים', 'בדיקת אטמי דלת ונזילות'],
          { intervalLabel: 'כל 3 חודשים' },
        );
      }
      if (m === 8) {
        push(
          `miele-annual-${year}-${m}`,
          'miele',
          year,
          m,
          3,
          'annual',
          'טיפול שנתי פנימי — Miele',
          'צוות אלקטרו-מכניקה',
          'טיפול שנתי פנימי נפרד מהטיפול המונע החיצוני של חברת יגב.',
          ['בדיקת גופי חימום וחיישנים', 'בדיקת זרועות שטיפה וממטרות', 'בדיקת ניקוז ואטימה'],
          { intervalLabel: 'כל 12 חודשים' },
        );
      }

      // ציוד מטבח
      if (m === 2 || m === 5 || m === 8 || m === 11) {
        push(
          `kitchen-q-${year}-${m}`,
          'kitchen',
          year,
          m,
          2,
          'quarterly',
          'טיפול תלת-חודשי — ציוד מטבח',
          'צוות אלקטרו-מכניקה',
          'בדיקת תקינות לציוד מטבח מוסדי ומערכות מסועים.',
          [
            'מיקסרים ותנורים',
            'מדיח כלים חלבי / בשרי',
            'מסוע חלבי ופס חלוקה',
            'מכונת קיצוץ / קילוף ירקות',
          ],
          { intervalLabel: 'כל 3 חודשים' },
        );
      }

      // מיטות חשמליות
      if (m === 2 || m === 5 || m === 8 || m === 11) {
        push(
          `beds-q-${year}-${m}`,
          'beds',
          year,
          m,
          2,
          'quarterly',
          'ביקורת תלת-חודשית — מיטות חשמליות',
          'צוות אלקטרו-מכניקה',
          'בדיקת דפנות, גלגלים ומעצור והפעלה חשמלית מלאה.',
          ['בדיקת תקינות דפנות המיטה', 'בדיקת גלגלים + מעצור', 'הפעלת המיטה החשמלית ובדיקת תקינות'],
          { intervalLabel: 'כל 3 חודשים' },
        );
      }

      // מנופי הרמת אדם — חודשי (ירוק)
      const liftWeek = m === 0 ? 3 : m === 1 ? 4 : m >= 9 ? 4 : 2;
      push(
        `lifts-m-${year}-${m}`,
        'lifts',
        year,
        m,
        liftWeek,
        'monthly',
        'טיפול חודשי — מנופי הרמת אדם',
        'צוות אלקטרו-מכניקה',
        'בדיקת תנועת המנוף, תקינות מטען ומפסק חירום.',
        ['בדיקת תקינות המנוף למעלה, למטה ולצדדים', 'בדיקת תקינות המטען', 'בדיקת תקינות מפסק חירום'],
        { intervalLabel: 'חודשי' },
      );

      // טרמינלים
      if (m === 2 || m === 5 || m === 8 || m === 11) {
        push(
          `terminals-q-${year}-${m}`,
          'terminals',
          year,
          m,
          4,
          'quarterly',
          'טיפול תלת-חודשי — טרמינלים',
          'צוות אלקטרו-מכניקה',
          'בדיקת תקינות חימום/קירור והתאמת תוכניות עבודה לשעות בפועל.',
          ['בדיקת תקינות חימום / קירור', 'בדיקת התאמת תוכניות עבודה (בוקר / צהריים / ערב)'],
          { intervalLabel: 'כל 3 חודשים' },
        );
      }
    }
  }

  // 2) Rolling external rules (14m / 26m / 12m / 6m / 1m) projected forward from anchor across 2026..2036
  for (const rule of ROLLING_EXTERNAL_RULES) {
    const anchor = rollingAnchors[rule.key] || {
      year: rule.defaultYear,
      month: rule.defaultMonth,
    };
    const startIdx = anchor.year * 12 + anchor.month;
    const minIdx = MIN_YEAR * 12;
    const maxIdx = MAX_YEAR * 12 + 11;

    // Step backward if anchor is after MIN_YEAR so earlier years remain consistent
    let idx = startIdx;
    while (idx - rule.intervalMonths >= minIdx) {
      idx -= rule.intervalMonths;
    }

    while (idx <= maxIdx) {
      const y = Math.floor(idx / 12);
      const m = idx % 12;
      if (y >= MIN_YEAR && y <= MAX_YEAR) {
        const id = `ext-${rule.key}-${y}-${m}`;
        push(
          id,
          rule.systemId,
          y,
          m,
          rule.week,
          'external',
          rule.title,
          rule.owner,
          rule.notes,
          rule.checklist,
          {
            ruleKey: rule.key,
            requiresCoordination: rule.requiresCoordination,
            intervalLabel:
              rule.intervalMonths === 1
                ? 'חודשי (חיצוני)'
                : rule.intervalMonths === 6
                  ? 'חצי-שנתי (כל 6 חודשים)'
                  : `כל ${rule.intervalMonths} חודשים`,
          },
        );
      }
      idx += rule.intervalMonths;
    }
  }

  // 3) Manual variable compressor 4,000/8,000-hour service (placed if user assigned a date)
  if (
    compressorService.year !== null &&
    compressorService.month !== null &&
    compressorService.year >= MIN_YEAR &&
    compressorService.year <= MAX_YEAR
  ) {
    const hoursLabel = compressorService.currentHours.trim()
      ? ` (קריאה אחרונה: ${compressorService.currentHours.trim()} שעות)`
      : '';
    push(
      `ext-comp-hours-${compressorService.year}-${compressorService.month}`,
      'compressors',
      compressorService.year,
      compressorService.month,
      Math.min(4, Math.max(1, compressorService.week)),
      'external',
      `טיפול ${compressorService.tier} שעות עבודה`,
      'אוטומציה ירוחם',
      `${compressorService.note}${hoursLabel}`,
      ['החלפת מסנני אוויר ושמן', 'בדיקת מפריד שמן', 'איפוס מונה שעות ורישום קריאה'],
      {
        ruleKey: 'comp-hours',
        requiresCoordination: true,
        intervalLabel: 'לפי שעות עבודה (4000 / 8000)',
      },
    );
  }

  // 4) User-added treatments selected from valid options
  for (const ct of customTreatments) {
    if (ct.year < MIN_YEAR || ct.year > MAX_YEAR) continue;
    const meta = TYPE_META[ct.type];
    push(
      ct.id,
      ct.systemId,
      ct.year,
      ct.month,
      Math.min(4, Math.max(1, ct.week)),
      ct.type,
      meta.label,
      ct.type === 'external' ? 'ספק חיצוני' : 'צוות אלקטרו-מכניקה',
      '',
      [],
    );
  }

  return items;
}

function formatDotTooltip(it: TreatmentItem): string {
  if (it.type === 'external') {
    return `${it.title} · ${it.owner}`;
  }
  const typeLabel = TYPE_META[it.type].label;
  return `${typeLabel} ל${it.systemName}`;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

const WEEKDAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

export interface ScheduleBoardProps {
  onOpenInspections?: () => void;
}

export default function ScheduleBoard({ onOpenInspections }: ScheduleBoardProps = {}) {
  const [today] = useState(() => new Date());
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentWeek = Math.min(4, Math.ceil(today.getDate() / 7));

  const [stored, setStored] = useState<StoredScheduleState>(() => loadScheduleState());
  const [view, setView] = useState<BoardView>('monthly');
  const [activeYear, setActiveYear] = useState(() =>
    Math.min(MAX_YEAR, Math.max(MIN_YEAR, currentYear)),
  );
  const [activeMonth, setActiveMonth] = useState(currentMonth);
  const [typeFilter, setTypeFilter] = useState<TreatmentType | null>(null);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedCell, setSelectedCell] = useState<{
    systemName: string;
    monthIdx: number;
    itemIds: string[];
  } | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addTab, setAddTab] = useState<'new' | 'coord'>('new');
  const [newYear, setNewYear] = useState(() =>
    Math.min(MAX_YEAR, Math.max(MIN_YEAR, currentYear)),
  );
  const [newMonth, setNewMonth] = useState(currentMonth);
  const [newWeek, setNewWeek] = useState(currentWeek);
  const [newSystemId, setNewSystemId] = useState(SYSTEMS[0].id);
  const [newType, setNewType] = useState<TreatmentType>('monthly');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveScheduleState(stored);
  }, [stored]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const treatments = useMemo(
    () =>
      buildAllTreatments(
        stored.rollingAnchors,
        stored.compressorService,
        stored.completedMap,
        stored.customTreatments,
      ),
    [
      stored.rollingAnchors,
      stored.compressorService,
      stored.completedMap,
      stored.customTreatments,
    ],
  );

  const canPrevMonth = activeYear > MIN_YEAR || activeMonth > 0;
  const canNextMonth = activeYear < MAX_YEAR || activeMonth < 11;
  const canPrevYear = activeYear > MIN_YEAR;
  const canNextYear = activeYear < MAX_YEAR;

  const handlePrevMonth = () => {
    if (!canPrevMonth) return;
    if (activeMonth === 0) {
      setActiveYear((y) => Math.max(MIN_YEAR, y - 1));
      setActiveMonth(11);
    } else {
      setActiveMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canNextMonth) return;
    if (activeMonth === 11) {
      setActiveYear((y) => Math.min(MAX_YEAR, y + 1));
      setActiveMonth(0);
    } else {
      setActiveMonth((m) => m + 1);
    }
  };

  const handlePrevYear = () => {
    if (!canPrevYear) return;
    setActiveYear((y) => Math.max(MIN_YEAR, y - 1));
  };

  const handleNextYear = () => {
    if (!canNextYear) return;
    setActiveYear((y) => Math.min(MAX_YEAR, y + 1));
  };

  const isViewingCurrentYear = activeYear === currentYear;
  const isViewingCurrentMonth = isViewingCurrentYear && activeMonth === currentMonth;

  const handleJumpToday = () => {
    setActiveYear(Math.min(MAX_YEAR, Math.max(MIN_YEAR, currentYear)));
    setActiveMonth(currentMonth);
    setView('monthly');
  };

  const yearTreatments = useMemo(
    () => treatments.filter((t) => t.year === activeYear && (!typeFilter || t.type === typeFilter)),
    [treatments, activeYear, typeFilter],
  );

  const daysInActiveMonth = useMemo(
    () => new Date(activeYear, activeMonth + 1, 0).getDate(),
    [activeYear, activeMonth],
  );

  const firstWeekdayOffset = useMemo(
    () => new Date(activeYear, activeMonth, 1).getDay(),
    [activeYear, activeMonth],
  );

  const dayItemsMap = useMemo(() => {
    const map: Record<number, TreatmentItem[]> = {};
    const monthItems = yearTreatments
      .filter((t) => t.month === activeMonth)
      .sort(
        (a, b) =>
          TYPE_RANK[a.type] - TYPE_RANK[b.type] ||
          a.systemName.localeCompare(b.systemName, 'he'),
      );

    const overrides = stored.dayOverrides || {};
    const weekWorkdayCounters: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

    monthItems.forEach((item) => {
      let targetDay: number;
      const override = overrides[item.id];
      if (typeof override === 'number' && override >= 1 && override <= daysInActiveMonth) {
        targetDay = override;
      } else {
        const w = Math.min(4, Math.max(1, item.week));
        const startDay = (w - 1) * 7 + 1;
        const endDay = w === 4 ? daysInActiveMonth : Math.min(daysInActiveMonth, startDay + 6);
        const workdays: number[] = [];
        for (let d = startDay; d <= endDay; d++) {
          const dow = new Date(activeYear, activeMonth, d).getDay();
          if (dow <= 4) workdays.push(d);
        }
        const pool = workdays.length > 0 ? workdays : [startDay];
        const idx = weekWorkdayCounters[w] % pool.length;
        weekWorkdayCounters[w] += 1;
        targetDay = pool[idx];
      }
      if (!map[targetDay]) map[targetDay] = [];
      map[targetDay].push(item);
    });

    return map;
  }, [yearTreatments, activeMonth, activeYear, daysInActiveMonth, stored.dayOverrides]);

  const calendarCells = useMemo(() => {
    const cells: Array<{ day: number | null; key: string }> = [];
    for (let i = 0; i < firstWeekdayOffset; i++) {
      cells.push({ day: null, key: `pad-start-${i}` });
    }
    for (let d = 1; d <= daysInActiveMonth; d++) {
      cells.push({ day: d, key: `day-${d}` });
    }
    const rem = cells.length % 7;
    if (rem !== 0) {
      for (let i = 0; i < 7 - rem; i++) {
        cells.push({ day: null, key: `pad-end-${i}` });
      }
    }
    return cells;
  }, [firstWeekdayOffset, daysInActiveMonth]);

  const selectedDayItems = useMemo(
    () => (selectedDay !== null ? dayItemsMap[selectedDay] || [] : []),
    [selectedDay, dayItemsMap],
  );

  const updateTreatmentDay = (id: string, day: number) => {
    const clamped = Math.min(daysInActiveMonth, Math.max(1, day));
    setStored((prev) => ({
      ...prev,
      dayOverrides: { ...(prev.dayOverrides || {}), [id]: clamped },
    }));
    showToast(`הטיפול הועבר ליום ${clamped} בחודש`);
  };

  const getTreatmentAssignedDay = (id: string): number => {
    const found = Object.entries(dayItemsMap).find(([, list]) => list.some((it) => it.id === id));
    return found ? Number(found[0]) : 1;
  };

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

  const selectedTreatment = useMemo(
    () => treatments.find((t) => t.id === selectedTreatmentId) || null,
    [treatments, selectedTreatmentId],
  );

  const selectedCellItems = useMemo(() => {
    if (!selectedCell) return [];
    const idSet = new Set(selectedCell.itemIds);
    return treatments
      .filter((t) => idSet.has(t.id))
      .sort((a, b) => TYPE_RANK[a.type] - TYPE_RANK[b.type] || a.week - b.week);
  }, [treatments, selectedCell]);

  const handleCellClick = (systemName: string, monthIdx: number, cellItems: TreatmentItem[]) => {
    if (cellItems.length === 0) return;
    if (window.matchMedia('(max-width: 640px)').matches) {
      setSelectedCell({
        systemName,
        monthIdx,
        itemIds: cellItems.map((it) => it.id),
      });
    }
  };

  // Rolling rules that are variable / require coordination
  const coordRules = useMemo(
    () => ROLLING_EXTERNAL_RULES.filter((r) => r.requiresCoordination),
    [],
  );

  const compressorUnscheduled =
    stored.compressorService.year === null || stored.compressorService.month === null;

  const toggleTreatmentComplete = (id: string) => {
    const item = treatments.find((t) => t.id === id);
    if (!item) return;
    const nextDone = !item.completed;
    setStored((prev) => ({
      ...prev,
      completedMap: { ...prev.completedMap, [id]: nextDone },
    }));
    showToast(
      nextDone
        ? `הטיפול "${item.systemName}" סומן כהושלם`
        : `הטיפול "${item.systemName}" הוחזר לממתין`,
    );
  };

  const toggleChecklistStep = (treatmentId: string, idx: number) => {
    const key = `${treatmentId}:${idx}`;
    setStored((prev) => ({
      ...prev,
      checkedSteps: { ...prev.checkedSteps, [key]: !prev.checkedSteps[key] },
    }));
  };

  const updateItemNote = (id: string, note: string) => {
    setStored((prev) => ({
      ...prev,
      itemNotes: { ...prev.itemNotes, [id]: note },
    }));
  };

  const updateRollingAnchor = (ruleKey: string, year: number, month: number) => {
    setStored((prev) => ({
      ...prev,
      rollingAnchors: { ...prev.rollingAnchors, [ruleKey]: { year, month } },
    }));
    showToast('תאריך העוגן עודכן והמועדים קדימה חושבו מחדש');
  };

  const updateCompressorService = (patch: Partial<VariableCompressorService>) => {
    setStored((prev) => ({
      ...prev,
      compressorService: { ...prev.compressorService, ...patch },
    }));
  };

  const openAddModal = () => {
    setNewYear(activeYear);
    setNewMonth(activeMonth);
    setNewWeek(1);
    setNewSystemId(SYSTEMS[0].id);
    setNewType('monthly');
    setAddTab('new');
    setAddOpen(true);
  };

  const handleAddTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `custom-${Date.now()}`;
    const entry: CustomTreatment = {
      id,
      systemId: newSystemId,
      year: newYear,
      month: newMonth,
      week: newWeek,
      type: newType,
    };
    setStored((prev) => ({
      ...prev,
      customTreatments: [...prev.customTreatments, entry],
    }));
    setAddOpen(false);
    const sys = SYSTEMS.find((s) => s.id === newSystemId);
    showToast(`נוסף ${TYPE_META[newType].label} — ${sys ? sys.name : ''}`);
  };

  const toggleLegendFilter = (key: TreatmentType) => {
    setTypeFilter((prev) => (prev === key ? null : key));
  };

  return (
    <div className="mx-root" dir="rtl">
      <div className="mx-main">
        {/* Page Header Row: Title + Clean Legend */}
        <section className="mx-page-head">
          <div className="mx-title-block">
            <h1 className="mx-title">לוח טיפולים</h1>
          </div>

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
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mx-legend-reset max-md:min-h-11"
                onClick={() => setTypeFilter(null)}
              >
                נקה סינון
              </Button>
            )}
          </div>
        </section>

        {/* ================= VIEW 1: MONTHLY CALENDAR GRID ================= */}
        {view === 'monthly' && (
          <section className="mx-board w-full max-w-[1840px] rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-4 shadow-[var(--elev-raised)] sm:p-5 dark:border-white/[0.07]" aria-label="לוח טיפולים חודשי">
            <div className="mx-board-head flex flex-wrap items-center justify-between gap-3 pb-4">
              <div className="mx-head-side flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="led-gradient-bg min-h-10 gap-1.5 rounded-xl border-0 px-3.5 text-xs font-semibold transition-transform active:scale-95"
                  onClick={openAddModal}
                  aria-label="הוסף טיפול"
                  title="הוסף טיפול"
                >
                  <Plus size="var(--icon-md)" aria-hidden="true" />
                  <span className="hidden sm:inline">טיפול חדש</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="cyber-btn min-h-10 gap-2 rounded-xl px-3.5 text-xs font-semibold"
                  onClick={handleJumpToday}
                >
                  <span className="size-2 rounded-full bg-[var(--pal-cyan)] shadow-[var(--led-glow-active)]" aria-hidden="true" />
                  <span>היום</span>
                </Button>
              </div>

              <div className="mx-month-nav flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="mx-nav-arrow min-h-10 min-w-10 rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.08]"
                  onClick={handlePrevMonth}
                  disabled={!canPrevMonth}
                  aria-label="חודש קודם"
                >
                  <ChevronRight size="var(--icon-md)" aria-hidden="true" />
                </Button>
                <div className="mx-month-label flex items-baseline gap-2 px-2">
                  <span className="mx-month-name font-sans text-lg font-bold text-[var(--eh-text)] sm:text-xl">
                    {MONTHS_HE[activeMonth]}
                  </span>
                  <span className="mx-month-year num-mono text-lg font-bold text-[var(--eh-text)] sm:text-xl" dir="ltr">
                    {activeYear}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="mx-nav-arrow min-h-10 min-w-10 rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.08]"
                  onClick={handleNextMonth}
                  disabled={!canNextMonth}
                  aria-label="חודש הבא"
                >
                  <ChevronLeft size="var(--icon-md)" aria-hidden="true" />
                </Button>
              </div>

              <div className="mx-head-side mx-head-view">
                <span className="mx-view-label hidden sm:inline">תצוגה</span>
                <Tabs value={view} onValueChange={(v) => setView(v as BoardView)} dir="rtl">
                  <TabsList className="mx-view-switcher" aria-label="בחירת תצוגת לוח">
                    <TabsTrigger
                      value="monthly"
                      className="mx-switch-btn is-active max-md:min-h-11"
                    >
                      חודשית
                    </TabsTrigger>
                    <TabsTrigger value="annual" className="mx-switch-btn max-md:min-h-11">
                      שנתית
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            {/* Mobile Compact Month Grid + Vertical Task Agenda (< md) */}
            <div className="flex flex-col gap-4 md:hidden">
              <div className="overflow-hidden rounded-[16px] border border-[var(--eh-hairline)] dark:border-white/[0.07]">
                <div className="grid grid-cols-7 bg-[var(--eh-surface-in)]">
                  {WEEKDAYS_HE.map((wd) => (
                    <div
                      key={`m-wd-${wd}`}
                      className="py-2 text-center font-sans text-[11px] font-semibold text-[var(--eh-text-muted)]"
                    >
                      {wd}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-px bg-[var(--eh-hairline)] dark:bg-white/[0.07]">
                  {calendarCells.map((cell) => {
                    if (cell.day === null) {
                      return (
                        <div
                          key={`m-${cell.key}`}
                          className="h-12 bg-[var(--eh-surface-in)]/60"
                          aria-hidden="true"
                        />
                      );
                    }
                    const d = cell.day;
                    const isToday = isViewingCurrentMonth && d === today.getDate();
                    const items = dayItemsMap[d] || [];
                    return (
                      <button
                        key={`m-${cell.key}`}
                        type="button"
                        onClick={() => {
                          setSelectedTreatmentId(null);
                          setSelectedDay(d);
                        }}
                        className="flex h-12 flex-col items-center justify-center gap-1 bg-[var(--eh-surface)] active:bg-[var(--eh-surface-hover)]"
                      >
                        <span
                          className={`num-mono inline-flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                            isToday ? 'text-white' : 'text-[var(--eh-text)]'
                          }`}
                          style={
                            isToday
                              ? {
                                  background: 'var(--accent-grad)',
                                  boxShadow: 'var(--led-glow-active)',
                                }
                              : undefined
                          }
                          dir="ltr"
                        >
                          {d}
                        </span>
                        <span className="flex h-1.5 items-center gap-0.5">
                          {items.slice(0, 3).map((it) => (
                            <span
                              key={`m-dot-${it.id}`}
                              className="size-1.5 rounded-full"
                              style={{ backgroundColor: TYPE_META[it.type].colorVar }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {Object.entries(dayItemsMap)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .flatMap(([dayNum, list]) =>
                    list.map((item) => {
                      const meta = TYPE_META[item.type];
                      return (
                        <button
                          key={`m-row-${item.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedDay(null);
                            setSelectedTreatmentId(item.id);
                          }}
                          className="flex w-full items-center gap-3 rounded-2xl border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-3.5 py-3 text-start transition-colors active:bg-[var(--eh-surface-hover)] dark:border-white/[0.06]"
                        >
                          <span
                            className="num-mono inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-xs font-bold text-[var(--eh-text)]"
                            dir="ltr"
                          >
                            {dayNum}
                          </span>
                          <span
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: meta.colorVar }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <div className={`truncate text-sm font-semibold text-[var(--eh-text)] ${item.completed ? 'line-through opacity-55' : ''}`}>
                              {item.systemName}
                            </div>
                            <div className="truncate text-xs text-[var(--eh-text-muted)]">
                              {meta.label} · {item.owner}
                            </div>
                          </div>
                          {item.requiresCoordination && !item.completed && (
                            <span className="shrink-0 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--eh-text-muted)]">
                              תיאום
                            </span>
                          )}
                        </button>
                      );
                    }),
                  )}
              </div>
            </div>

            {/* Desktop Full-Width 7-Column Hebrew Monthly Calendar Grid (md:) */}
            <div className="hidden overflow-x-auto pb-1 md:block">
              <div className="w-full min-w-[720px]">
                {/* Weekday headers */}
                <div className="grid grid-cols-7 gap-px overflow-hidden rounded-t-[16px] border border-b-0 border-[var(--eh-hairline)] bg-[var(--eh-hairline)] dark:border-white/[0.07] dark:bg-white/[0.07]">
                  {WEEKDAYS_HE.map((wd) => (
                    <div
                      key={wd}
                      className="bg-[var(--eh-surface-in)] py-2.5 text-center font-sans text-xs font-semibold text-[var(--eh-text-muted)] sm:text-sm"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7 gap-px overflow-hidden rounded-b-[16px] border border-[var(--eh-hairline)] bg-[var(--eh-hairline)] dark:border-white/[0.07] dark:bg-white/[0.07]">
                  {calendarCells.map((cell) => {
                    if (cell.day === null) {
                      return (
                        <div
                          key={cell.key}
                          className="min-h-[120px] bg-[var(--eh-surface-in)]/60"
                          aria-hidden="true"
                        />
                      );
                    }
                    const d = cell.day;
                    const isToday = isViewingCurrentMonth && d === today.getDate();
                    const items = dayItemsMap[d] || [];
                    return (
                      <div
                        key={cell.key}
                        onClick={() => {
                          setSelectedTreatmentId(null);
                          setSelectedDay(d);
                        }}
                        className="flex min-h-[120px] cursor-pointer flex-col gap-1.5 bg-[var(--eh-surface)] p-2 text-start transition-colors hover:bg-[var(--eh-surface-hover)]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTreatmentId(null);
                              setSelectedDay(d);
                            }}
                            aria-label={`יום ${d} ${MONTHS_HE[activeMonth]}`}
                            className={`num-mono inline-flex size-7 items-center justify-center rounded-full text-xs font-bold transition-transform hover:scale-105 ${
                              isToday ? 'text-white' : 'text-[var(--eh-text)]'
                            }`}
                            style={
                              isToday
                                ? {
                                    background: 'var(--accent-grad)',
                                    boxShadow: 'var(--led-glow-active)',
                                  }
                                : undefined
                            }
                            dir="ltr"
                          >
                            {d}
                          </button>
                          {items.length > 0 && (
                            <span className="num-mono text-[10px] font-medium text-[var(--eh-text-muted)]" dir="ltr">
                              {items.length}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1">
                          {items.map((item) => {
                            const meta = TYPE_META[item.type];
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDay(null);
                                  setSelectedTreatmentId(item.id);
                                }}
                                title={`${item.systemName} — ${item.title} (${item.owner})`}
                                className={`flex w-full items-center gap-1.5 rounded-lg border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2 py-1 text-start text-[11px] font-medium text-[var(--eh-text)] transition-colors hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.06] ${
                                  item.completed ? 'opacity-55 line-through' : ''
                                }`}
                              >
                                <span
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: meta.colorVar }}
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 truncate">{item.systemName}</span>
                                {item.requiresCoordination && !item.completed && (
                                  <span className="hidden shrink-0 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-1.5 text-[9px] font-semibold text-[var(--eh-text-muted)] xl:inline-block">
                                    תיאום
                                  </span>
                                )}
                                {item.completed && (
                                  <CircleCheck
                                    size="12"
                                    className="shrink-0 text-[var(--freq-m)]"
                                    aria-label="הושלם"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= VIEW 2: ANNUAL MAP ================= */}
        {view === 'annual' && (
          <section className="mx-board mx-annual-board" aria-label="מפת טיפולים שנתית">
            <div className="mx-board-head mx-annual-head">
              <div className="mx-head-side">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="mx-add-btn max-md:min-h-11 max-md:min-w-11"
                  onClick={openAddModal}
                  aria-label="הוסף טיפול"
                  title="הוסף טיפול"
                >
                  <Plus size="var(--icon-md)" aria-hidden="true" />
                </Button>
              </div>

              <div className="mx-month-nav">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="mx-nav-arrow max-md:min-h-11 max-md:min-w-11"
                  onClick={handlePrevYear}
                  disabled={!canPrevYear}
                  aria-label="שנה קודמת"
                >
                  <ChevronRight size="var(--icon-md)" aria-hidden="true" />
                </Button>
                <div className="mx-month-label mx-year-only">
                  <span className="mx-month-year" dir="ltr">
                    {activeYear}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="mx-nav-arrow max-md:min-h-11 max-md:min-w-11"
                  onClick={handleNextYear}
                  disabled={!canNextYear}
                  aria-label="שנה הבאה"
                >
                  <ChevronLeft size="var(--icon-md)" aria-hidden="true" />
                </Button>
              </div>

              <div className="mx-head-side mx-head-view">
                <span className="mx-view-label">תצוגה</span>
                <Tabs value={view} onValueChange={(v) => setView(v as BoardView)} dir="rtl">
                  <TabsList className="mx-view-switcher" aria-label="בחירת תצוגת לוח">
                    <TabsTrigger value="monthly" className="mx-switch-btn max-md:min-h-11">
                      חודשית
                    </TabsTrigger>
                    <TabsTrigger
                      value="annual"
                      className="mx-switch-btn is-active max-md:min-h-11"
                    >
                      שנתית
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            {/* 12-Month Overview Card Grid */}
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {MONTHS_HE.map((mLabel, mIdx) => {
                const isCur = activeYear === currentYear && mIdx === currentMonth;
                const monthItems = yearTreatments.filter((t) => t.month === mIdx);
                const doneCount = monthItems.filter((t) => t.completed).length;
                const pct = monthItems.length ? Math.round((doneCount / monthItems.length) * 100) : 0;
                return (
                  <button
                    key={`card-${mLabel}`}
                    type="button"
                    onClick={() => {
                      setActiveMonth(mIdx);
                      setView('monthly');
                    }}
                    className={`cyber-card flex flex-col gap-3 rounded-[20px] p-4 text-start transition-all hover:bg-[var(--eh-surface-hover)] ${
                      isCur ? 'led-active-rim' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-sm font-bold text-[var(--eh-text)]">
                        {mLabel}
                      </span>
                      <span
                        className="cyber-recessed num-mono inline-flex h-6 min-w-8 items-center justify-center rounded-full px-2 text-xs font-semibold text-[var(--eh-text)]"
                        dir="ltr"
                      >
                        {monthItems.length}
                      </span>
                    </div>
                    <div className="cyber-recessed h-2 w-full overflow-hidden rounded-full border-0">
                      <div
                        className={pct > 0 ? 'led-gradient-bg h-full rounded-full' : 'h-full'}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--eh-text-muted)]">
                      <span>הושלמו <span className="num-mono font-semibold text-[var(--eh-text)]" dir="ltr">{doneCount}/{monthItems.length}</span></span>
                      <span className="num-mono font-semibold text-[var(--accent-text)]" dir="ltr">{pct}%</span>
                    </div>
                  </button>
                );
              })}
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
                            <span className="mx-th-full">{mLabel}</span>
                            <span className="mx-th-short" dir="ltr">
                              {mIdx + 1}
                            </span>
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
                          <td
                            key={mLabel}
                            className={`mx-cell ${isCur ? 'is-current-col' : ''} ${cellItems.length > 0 ? 'has-items' : ''}`}
                            onClick={() => handleCellClick(sys.name, mIdx, cellItems)}
                          >
                            {cellItems.length > 0 ? (
                              <div className="mx-dot-cluster">
                                {cellItems.map((it) => {
                                  const meta = TYPE_META[it.type];
                                  return (
                                    <Tooltip key={it.id}>
                                      <TooltipTrigger asChild>
                                        <button
                                          type="button"
                                          className={`mx-matrix-dot-btn ${it.completed ? 'is-done' : ''}`}
                                          onClick={(e) => {
                                            if (window.matchMedia('(max-width: 640px)').matches) {
                                              e.stopPropagation();
                                              handleCellClick(sys.name, mIdx, cellItems);
                                              return;
                                            }
                                            setSelectedTreatmentId(it.id);
                                          }}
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
                                      </TooltipTrigger>
                                      <TooltipContent
                                        side="top"
                                        dir="rtl"
                                        className="mx-portal hidden sm:inline-flex border-[length:var(--line-1_5px)] bg-[var(--eh-surface-elevated)] px-3.5 py-1.5 text-center text-[length:var(--type-12_5px)] font-medium text-[var(--eh-text)]"
                                        style={{
                                          borderColor: meta.colorVar,
                                          boxShadow: meta.glowVar,
                                        }}
                                      >
                                        {formatDotTooltip(it)}
                                      </TooltipContent>
                                    </Tooltip>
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

      {/* Add Treatment & External Coordination Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          dir="rtl"
          className={`mx-portal mx-dialog-content max-h-[var(--measure-90vh)] overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-[var(--modal-shadow)] ${addTab === 'coord' ? 'sm:max-w-[var(--measure-760px)]' : 'sm:max-w-[var(--measure-492px)]'}`}
        >
          <DialogHeader className="text-start">
            <DialogTitle id="mx-add-title" className="mx-add-heading text-start">
              {addTab === 'new' ? 'הוספת טיפול' : 'תיאום חיצוני ושעות עבודה'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              הוספת טיפול חדש ללוח או עדכון תיאום חיצוני ומועדי עוגן
            </DialogDescription>
          </DialogHeader>

          <Tabs
            value={addTab}
            onValueChange={(v) => setAddTab(v as 'new' | 'coord')}
            dir="rtl"
            className="w-full"
          >
            <TabsList className="mx-view-switcher mx-add-tabs w-full">
              <TabsTrigger value="new" className="mx-switch-btn max-md:min-h-11">
                הוספת טיפול
              </TabsTrigger>
              <TabsTrigger value="coord" className="mx-switch-btn max-md:min-h-11">
                תיאום חיצוני
              </TabsTrigger>
            </TabsList>

            <TabsContent value="new" className="mt-4">
              <form className="mx-add-panel-body" onSubmit={handleAddTreatment}>
                <div className="mx-add-form-grid">
                  <div className="mx-coord-field">
                    <label htmlFor="mx-new-year">שנה</label>
                    <Select
                      dir="rtl"
                      value={String(newYear)}
                      onValueChange={(v) => setNewYear(Number(v))}
                    >
                      <SelectTrigger
                        id="mx-new-year"
                        className="w-full text-base md:text-sm max-md:min-h-11"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent dir="rtl" className="mx-portal">
                        {Array.from(
                          { length: MAX_YEAR - MIN_YEAR + 1 },
                          (_, i) => MIN_YEAR + i,
                        ).map((y) => (
                          <SelectItem key={y} value={String(y)}>
                            <span dir="ltr">{y}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mx-coord-field">
                    <label htmlFor="mx-new-month">חודש</label>
                    <Select
                      dir="rtl"
                      value={String(newMonth)}
                      onValueChange={(v) => setNewMonth(Number(v))}
                    >
                      <SelectTrigger
                        id="mx-new-month"
                        className="w-full text-base md:text-sm max-md:min-h-11"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent dir="rtl" className="mx-portal">
                        {MONTHS_HE.map((mName, idx) => (
                          <SelectItem key={mName} value={String(idx)}>
                            {mName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mx-coord-field">
                    <label htmlFor="mx-new-week">שבוע</label>
                    <Select
                      dir="rtl"
                      value={String(newWeek)}
                      onValueChange={(v) => setNewWeek(Number(v))}
                    >
                      <SelectTrigger
                        id="mx-new-week"
                        className="w-full text-base md:text-sm max-md:min-h-11"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent dir="rtl" className="mx-portal">
                        {[1, 2, 3, 4].map((w) => (
                          <SelectItem key={w} value={String(w)}>
                            שבוע <span dir="ltr">{w}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mx-coord-field">
                    <label htmlFor="mx-new-system">ציוד</label>
                    <Select
                      dir="rtl"
                      value={newSystemId}
                      onValueChange={(v) => setNewSystemId(v)}
                    >
                      <SelectTrigger
                        id="mx-new-system"
                        className="w-full text-base md:text-sm max-md:min-h-11"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent dir="rtl" className="mx-portal">
                        {SYSTEMS.map((sys) => (
                          <SelectItem key={sys.id} value={sys.id}>
                            {sys.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="mx-coord-field mx-add-full">
                    <label htmlFor="mx-new-type">סוג טיפול</label>
                    <Select
                      dir="rtl"
                      value={newType}
                      onValueChange={(v) => setNewType(v as TreatmentType)}
                    >
                      <SelectTrigger
                        id="mx-new-type"
                        className="w-full text-base md:text-sm max-md:min-h-11"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent dir="rtl" className="mx-portal">
                        {TYPE_ORDER.map((key) => (
                          <SelectItem key={key} value={key}>
                            {TYPE_META[key].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter className="mx-modal-actions mt-2 flex-row gap-2 sm:justify-start">
                  <Button type="submit" className="mx-primary-btn max-md:min-h-11">
                    <Plus size="var(--icon-sm)" aria-hidden="true" />
                    <span>הוסף ללוח</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="mx-ghost-btn max-md:min-h-11"
                    onClick={() => setAddOpen(false)}
                  >
                    ביטול
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>

            <TabsContent value="coord" className="mt-4">
              <div className="mx-add-panel-body">
                <div className="mx-coord-block">
                  <div className="mx-coord-block-head">
                    <div>
                      <strong>מדחסי אוויר — 4,000 / 8,000 שעות (אוטומציה ירוחם)</strong>
                      <span className="mx-coord-sub">
                        {compressorUnscheduled
                          ? 'לא משובץ — בחר חודש ושנה לפי קריאת שעות'
                          : `משובץ ל${MONTHS_HE[stored.compressorService.month!]} ${stored.compressorService.year}`}
                      </span>
                    </div>
                    {!compressorUnscheduled && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mx-legend-reset max-md:min-h-11"
                        onClick={() => updateCompressorService({ year: null, month: null })}
                      >
                        נקה שיבוץ
                      </Button>
                    )}
                  </div>

                  <div className="mx-add-form-grid">
                    <div className="mx-coord-field">
                      <label htmlFor="mx-comp-tier">סוג טיפול</label>
                      <Select
                        dir="rtl"
                        value={stored.compressorService.tier}
                        onValueChange={(v) =>
                          updateCompressorService({ tier: v as '4000' | '8000' })
                        }
                      >
                        <SelectTrigger
                          id="mx-comp-tier"
                          className="w-full text-base md:text-sm max-md:min-h-11"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent dir="rtl" className="mx-portal">
                          <SelectItem value="4000">4,000 שעות</SelectItem>
                          <SelectItem value="8000">8,000 שעות</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="mx-coord-field">
                      <label htmlFor="mx-comp-month">חודש משובץ</label>
                      <Select
                        dir="rtl"
                        value={
                          stored.compressorService.month === null
                            ? '__none__'
                            : String(stored.compressorService.month)
                        }
                        onValueChange={(v) =>
                          updateCompressorService({
                            month: v === '__none__' ? null : Number(v),
                            year:
                              v === '__none__'
                                ? null
                                : (stored.compressorService.year ?? activeYear),
                          })
                        }
                      >
                        <SelectTrigger
                          id="mx-comp-month"
                          className="w-full text-base md:text-sm max-md:min-h-11"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent dir="rtl" className="mx-portal">
                          <SelectItem value="__none__">לא משובץ</SelectItem>
                          {MONTHS_HE.map((mName, idx) => (
                            <SelectItem key={mName} value={String(idx)}>
                              {mName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="mx-coord-field mx-add-full">
                      <label htmlFor="mx-comp-year">שנה משובצת</label>
                      <Select
                        dir="rtl"
                        value={
                          stored.compressorService.year === null
                            ? '__none__'
                            : String(stored.compressorService.year)
                        }
                        onValueChange={(v) =>
                          updateCompressorService({
                            year: v === '__none__' ? null : Number(v),
                          })
                        }
                      >
                        <SelectTrigger
                          id="mx-comp-year"
                          className="w-full text-base md:text-sm max-md:min-h-11"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent dir="rtl" className="mx-portal">
                          <SelectItem value="__none__">—</SelectItem>
                          {Array.from(
                            { length: MAX_YEAR - MIN_YEAR + 1 },
                            (_, i) => MIN_YEAR + i,
                          ).map((y) => (
                            <SelectItem key={y} value={String(y)}>
                              <span dir="ltr">{y}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="mx-coord-block">
                  <div className="mx-coord-block-head">
                    <div>
                      <strong>תאריכי עוגן לביקורות חיצוניות מתגלגלות</strong>
                      <span className="mx-coord-sub">
                        עדכון חודש ושנה יחשב מחדש את כל המועדים העתידיים אוטומטית
                      </span>
                    </div>
                  </div>

                  <div className="mx-anchor-grid">
                    {coordRules.map((rule) => {
                      const anchor = stored.rollingAnchors[rule.key] || {
                        year: rule.defaultYear,
                        month: rule.defaultMonth,
                      };
                      const sys = SYSTEMS.find((s) => s.id === rule.systemId);
                      return (
                        <div key={rule.key} className="mx-anchor-row">
                          <div className="mx-anchor-info">
                            <strong>
                              {sys ? `${sys.name} — ` : ''}
                              {rule.title}
                            </strong>
                            <span>
                              {rule.owner} · כל {rule.intervalMonths} חודשים
                            </span>
                          </div>
                          <div className="mx-anchor-controls">
                            <Select
                              dir="rtl"
                              value={String(anchor.month)}
                              onValueChange={(v) =>
                                updateRollingAnchor(rule.key, anchor.year, Number(v))
                              }
                            >
                              <SelectTrigger
                                aria-label={`חודש עוגן ${rule.title}`}
                                className="min-w-[var(--measure-110px)] text-base md:text-sm max-md:min-h-11"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent dir="rtl" className="mx-portal">
                                {MONTHS_HE.map((mName, idx) => (
                                  <SelectItem key={mName} value={String(idx)}>
                                    {mName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              dir="rtl"
                              value={String(anchor.year)}
                              onValueChange={(v) =>
                                updateRollingAnchor(rule.key, Number(v), anchor.month)
                              }
                            >
                              <SelectTrigger
                                aria-label={`שנת עוגן ${rule.title}`}
                                className="min-w-[var(--measure-84px)] text-base md:text-sm max-md:min-h-11"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent dir="rtl" className="mx-portal">
                                {Array.from(
                                  { length: MAX_YEAR - MIN_YEAR + 1 },
                                  (_, i) => MIN_YEAR + i,
                                ).map((y) => (
                                  <SelectItem key={y} value={String(y)}>
                                    <span dir="ltr">{y}</span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <DialogFooter className="mx-modal-actions mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="mx-ghost-btn mx-add-full max-md:min-h-11"
                    onClick={() => setAddOpen(false)}
                  >
                    סגור
                  </Button>
                </DialogFooter>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Mobile Cell Treatments Bottom Sheet */}
      <Sheet
        open={Boolean(selectedCell && selectedCellItems.length > 0)}
        onOpenChange={(open) => {
          if (!open) setSelectedCell(null);
        }}
      >
        <SheetContent
          side="bottom"
          dir="rtl"
          className="mx-portal max-h-[var(--measure-82vh)] overflow-y-auto rounded-t-[var(--radius-xl)] border-t border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 pb-7 pt-3 text-[var(--text-primary)]"
        >
          <div className="mx-sheet-handle mx-auto mb-2" aria-hidden="true" />
          <SheetHeader className="text-start">
            <SheetTitle id="mx-sheet-title">{selectedCell?.systemName}</SheetTitle>
            <SheetDescription>
              {selectedCell ? (
                <>
                  {MONTHS_HE[selectedCell.monthIdx]} <span dir="ltr">{activeYear}</span> ·{' '}
                  <span dir="ltr">{selectedCellItems.length}</span>{' '}
                  {selectedCellItems.length === 1 ? 'טיפול' : 'טיפולים'}
                </>
              ) : null}
            </SheetDescription>
          </SheetHeader>

          <div className="mx-sheet-list mt-3">
            {selectedCellItems.map((it) => {
              const meta = TYPE_META[it.type];
              return (
                <button
                  key={it.id}
                  type="button"
                  className={`mx-sheet-row ${it.completed ? 'is-done' : ''}`}
                  onClick={() => {
                    setSelectedCell(null);
                    setSelectedTreatmentId(it.id);
                  }}
                >
                  <span
                    className="mx-led-dot mx-sheet-dot"
                    style={{
                      backgroundColor: meta.colorVar,
                      boxShadow: meta.glowVar,
                    }}
                  />
                  <div className="mx-sheet-row-body">
                    <div className="mx-sheet-row-top">
                      <strong>{it.title}</strong>
                      {it.completed ? (
                        <Badge variant="outline" className="mx-sheet-status is-done">
                          הושלם
                        </Badge>
                      ) : it.requiresCoordination ? (
                        <Badge variant="outline" className="mx-sheet-status is-coord">
                          תיאום
                        </Badge>
                      ) : null}
                    </div>
                    <span className="mx-sheet-row-sub">
                      {meta.label} · {it.owner} · שבוע <span dir="ltr">{it.week}</span>
                    </span>
                  </div>
                  <ChevronLeft size="var(--icon-sm)" className="mx-sheet-chev" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>

      {/* Interactive Side Drawer (Task Details & Day Overview) */}
      <Sheet
        open={Boolean(selectedTreatment || selectedDay !== null)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTreatmentId(null);
            setSelectedDay(null);
          }
        }}
      >
        <SheetContent
          side="left"
          dir="rtl"
          className="mx-portal flex w-full max-w-[440px] flex-col gap-4 overflow-y-auto border-e border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-6 text-[var(--eh-text)] shadow-[var(--elev-raised)] dark:border-white/[0.08]"
        >
          {selectedTreatment ? (
            <>
              <div className="flex flex-wrap items-center gap-2 pe-8">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 py-0.5 text-xs font-medium text-[var(--eh-text)] dark:border-white/[0.08]">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: TYPE_META[selectedTreatment.type].colorVar }}
                  />
                  {TYPE_META[selectedTreatment.type].label}
                </span>
                <Badge
                  variant="outline"
                  className={`mx-status-chip ${selectedTreatment.completed ? 'is-done' : ''}`}
                >
                  {selectedTreatment.completed ? 'הושלם' : 'מתוכנן'}
                </Badge>
                {selectedTreatment.requiresCoordination && !selectedTreatment.completed && (
                  <Badge variant="outline" className="mx-status-chip is-coord">
                    תיאום
                  </Badge>
                )}
              </div>

              <SheetHeader className="text-start">
                <SheetTitle id="mx-modal-title">{selectedTreatment.systemName}</SheetTitle>
                <SheetDescription>
                  {selectedTreatment.title}
                  {selectedTreatment.intervalLabel ? ` · ${selectedTreatment.intervalLabel}` : ''}
                </SheetDescription>
              </SheetHeader>

              <div className="mx-detail-grid">
                <div className="mx-detail-item">
                  <Clock size="var(--icon-15px)" className="mx-detail-icon" aria-hidden="true" />
                  <div>
                    <span className="mx-detail-label">מועד משוער</span>
                    <span className="mx-detail-value">
                      יום <span className="num-mono" dir="ltr">{getTreatmentAssignedDay(selectedTreatment.id)}</span> ·{' '}
                      {MONTHS_HE[selectedTreatment.month]}{' '}
                      <span className="num-mono" dir="ltr">{selectedTreatment.year}</span>
                    </span>
                  </div>
                </div>
                <div className="mx-detail-item">
                  <Building2 size="var(--icon-15px)" className="mx-detail-icon" aria-hidden="true" />
                  <div>
                    <span className="mx-detail-label">מיקום</span>
                    <span className="mx-detail-value">{selectedTreatment.location}</span>
                  </div>
                </div>
                <div className="mx-detail-item">
                  <Wrench size="var(--icon-15px)" className="mx-detail-icon" aria-hidden="true" />
                  <div>
                    <span className="mx-detail-label">גורם מבצע</span>
                    <span className="mx-detail-value">{selectedTreatment.owner}</span>
                  </div>
                </div>
                <div className="mx-detail-item">
                  <ShieldCheck size="var(--icon-15px)" className="mx-detail-icon" aria-hidden="true" />
                  <div>
                    <span className="mx-detail-label">היקף</span>
                    <span className="mx-detail-value">{selectedTreatment.units}</span>
                  </div>
                </div>
              </div>

              {/* Reschedule Day Control */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-4 py-3 shadow-[var(--elev-inset-sm)] dark:border-white/[0.06]">
                <label htmlFor="mx-reschedule-day" className="text-xs font-semibold text-[var(--eh-text)]">
                  שיבוץ מחדש ליום בחודש
                </label>
                <select
                  id="mx-reschedule-day"
                  value={getTreatmentAssignedDay(selectedTreatment.id)}
                  onChange={(e) => updateTreatmentDay(selectedTreatment.id, Number(e.target.value))}
                  className="num-mono h-9 rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-3 text-sm font-semibold text-[var(--eh-text)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.08]"
                  dir="ltr"
                >
                  {Array.from({ length: daysInActiveMonth }, (_, i) => i + 1).map((dayNum) => (
                    <option key={dayNum} value={dayNum}>
                      {dayNum}
                    </option>
                  ))}
                </select>
              </div>

              {selectedTreatment.notes && (
                <div className="mx-modal-notes">
                  <FileText size="var(--icon-14px)" className="mx-detail-icon" aria-hidden="true" />
                  <p>{selectedTreatment.notes}</p>
                </div>
              )}

              <div className="mx-modal-custom-note">
                <label htmlFor="mx-item-note-input">הערה ידנית / תיעוד שעות עבודה ותיאום</label>
                <Textarea
                  id="mx-item-note-input"
                  rows={2}
                  className="min-h-20 text-base md:text-sm"
                  placeholder="לדוגמה: תואם לתאריך..., קריאת שעות..., הערת טכנאי..."
                  value={stored.itemNotes[selectedTreatment.id] || ''}
                  onChange={(e) => updateItemNote(selectedTreatment.id, e.target.value)}
                />
              </div>

              {selectedTreatment.checklist.length > 0 && (
                <div className="mx-checklist">
                  <div className="mx-checklist-title">סעיפי ביצוע עיקריים</div>
                  <div className="mx-checklist-list">
                    {selectedTreatment.checklist.map((step, idx) => {
                      const checked =
                        selectedTreatment.completed ||
                        Boolean(stored.checkedSteps[`${selectedTreatment.id}:${idx}`]);
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`mx-check-row ${checked ? 'is-checked' : ''}`}
                          onClick={() => toggleChecklistStep(selectedTreatment.id, idx)}
                        >
                          <span className="mx-checkbox">
                            {checked && <CircleCheck size="var(--icon-13px)" aria-hidden="true" />}
                          </span>
                          <span>{step}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-auto flex flex-col gap-2.5 pt-2">
                <Button
                  type="button"
                  variant={selectedTreatment.completed ? 'secondary' : 'default'}
                  className="min-h-11 w-full gap-2 rounded-xl border-0 font-semibold text-white shadow-[var(--led-glow-active)]"
                  style={selectedTreatment.completed ? undefined : { background: 'var(--accent-grad)' }}
                  onClick={() => toggleTreatmentComplete(selectedTreatment.id)}
                >
                  <CircleCheck size="var(--icon-sm)" aria-hidden="true" />
                  <span>
                    {selectedTreatment.completed ? 'החזר לסטטוס ממתין' : 'סמן טיפול כהושלם'}
                  </span>
                </Button>
                {onOpenInspections && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 w-full gap-2 rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] font-medium shadow-[var(--elev-raised-sm)] hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.08]"
                    onClick={() => {
                      setSelectedTreatmentId(null);
                      setSelectedDay(null);
                      onOpenInspections();
                    }}
                  >
                    <FileText size="var(--icon-sm)" aria-hidden="true" />
                    <span>פתח טופס ביקורת</span>
                  </Button>
                )}
              </div>
            </>
          ) : selectedDay !== null ? (
            <>
              <SheetHeader className="text-start">
                <SheetTitle>
                  <span className="num-mono" dir="ltr">{selectedDay}</span> {MONTHS_HE[activeMonth]}{' '}
                  <span className="num-mono" dir="ltr">{activeYear}</span>
                </SheetTitle>
                <SheetDescription>
                  {selectedDayItems.length > 0 ? (
                    <>
                      <span className="num-mono" dir="ltr">{selectedDayItems.length}</span> טיפולים מתוזמנים ליום זה
                    </>
                  ) : (
                    'אין טיפולים מתוזמנים ליום זה'
                  )}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-2.5">
                {selectedDayItems.map((it) => {
                  const meta = TYPE_META[it.type];
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        setSelectedDay(null);
                        setSelectedTreatmentId(it.id);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] p-3.5 text-start transition-colors hover:border-[var(--eh-led-hairline)] dark:border-white/[0.06]"
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.colorVar }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[var(--eh-text)]">
                          {it.systemName}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--eh-text-muted)]">
                          {meta.label} · {it.owner}
                        </div>
                      </div>
                      {it.requiresCoordination && !it.completed && (
                        <span className="shrink-0 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--eh-text-muted)]">
                          תיאום
                        </span>
                      )}
                      <ChevronLeft size="var(--icon-sm)" className="shrink-0 text-[var(--eh-text-muted)]" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                className="mt-auto min-h-11 w-full gap-2 rounded-xl border-0 font-semibold text-white shadow-[var(--led-glow-active)]"
                style={{ background: 'var(--accent-grad)' }}
                onClick={() => {
                  setNewYear(activeYear);
                  setNewMonth(activeMonth);
                  setNewWeek(Math.min(4, Math.ceil(selectedDay / 7)));
                  setNewSystemId(SYSTEMS[0].id);
                  setNewType('monthly');
                  setAddTab('new');
                  setSelectedDay(null);
                  setAddOpen(true);
                }}
              >
                <Plus size="var(--icon-sm)" aria-hidden="true" />
                <span>הוסף טיפול ליום זה</span>
              </Button>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Subtle Toast */}
      {toast && (
        <div className="mx-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
