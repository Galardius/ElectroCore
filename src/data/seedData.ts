// Auto-generated Single Source of Truth seed data from local MECHANIX / ElectroCore files
import type {
  DepartmentContact,
  Equipment,
  FaultGuide,
  InspectionRecord,
  InspectionTemplate,
  MaintenanceSchedule,
  SystemModel,
  User,
  Vendor,
} from '../types/domain';

export const TODAY_ISO: string = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
})();

export const SEED_USERS: User[] = [
  {
    "user_id": "u-shimon",
    "name": "שמעון",
    "initial": "ש",
    "role": "manager",
    "title": "מנהל תחום אלקטרו-מכניקה",
    "phone": "053-7678323"
  },
  {
    "user_id": "u-yossi",
    "name": "יוסי",
    "initial": "י",
    "role": "technician",
    "title": "טכנאי אלקטרו-מכניקה",
    "phone": "054-2039976"
  },
  {
    "user_id": "u-adir",
    "name": "אדיר",
    "initial": "א",
    "role": "technician",
    "title": "טכנאי אלקטרו-מכניקה",
    "phone": "052-4634663"
  },
  {
    "user_id": "u-haim",
    "name": "חיים",
    "initial": "ח",
    "role": "technician",
    "title": "טכנאי אלקטרו-מכניקה",
    "phone": "053-7678284"
  }
];

export const SEED_VENDORS: Vendor[] = [
  {
    "vendor_id": "v-tuttnauer",
    "name": "Tuttnauer (אספקה סטרילית)",
    "domain": "עיקור וחיטוי",
    "role": "אוטוקלבים, מחוללי קיטור, ולידציה ואולטרסוניק",
    "contact_person": "מוקד שירות טוטנאוור",
    "phone": "02-9904603",
    "can_wa": false,
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01",
      "AC-DN-01",
      "AC-DN-02",
      "SG-11",
      "US-80-1",
      "US-80-2",
      "US-RED-1",
      "DRY-STERIL"
    ],
    "docs": [
      {
        "doc_id": "doc-tutt-2026",
        "year": 2026,
        "title": "אישור ספק מורשה ולידציות 2026",
        "expiry_date": "2027-01-15",
        "file_label": "Tuttnauer_Auth_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-tutt-2025",
        "year": 2025,
        "title": "אישור ספק מורשה ולידציות 2025",
        "expiry_date": "2025-12-31",
        "file_label": "Tuttnauer_Auth_2025.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-tutt-2024",
        "year": 2024,
        "title": "אישור ספק מורשה ולידציות 2024",
        "expiry_date": "2024-12-31",
        "file_label": "Tuttnauer_Auth_2024.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-treigerman",
    "name": "אריה טרייגרמן — מהנדס בודק",
    "domain": "רגולציה ובטיחות",
    "role": "בודק מוסמך לכלי לחץ, אוטוקלבים ומחוללי קיטור (כל 14 חודשים)",
    "contact_person": "אריה טרייגרמן",
    "phone": "050-5234118",
    "can_wa": true,
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01",
      "SG-11",
      "CMP-01",
      "CMP-02",
      "ELV-MAIN",
      "HST-REHAB"
    ],
    "docs": [
      {
        "doc_id": "doc-treig-2026",
        "year": 2026,
        "title": "תעודת הסמכה בודק מוסמך — משרד העבודה 2026",
        "expiry_date": "2026-12-28",
        "file_label": "Treigerman_Cert_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-treig-2025",
        "year": 2025,
        "title": "תעודת הסמכה בודק מוסמך 2025",
        "expiry_date": "2025-12-31",
        "file_label": "Treigerman_Cert_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-yanir",
    "name": "י. יניר — ניקוי כימי",
    "domain": "עיקור וחיטוי",
    "role": "ניקוי כימי שנתי לאוטוקלבים 11/12/13 ומחוללי קיטור",
    "contact_person": "מוקד י. יניר",
    "phone": "08-9214450",
    "can_wa": false,
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "SG-11"
    ],
    "docs": [
      {
        "doc_id": "doc-v-yanir-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — י. יניר — ניקוי כימי",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-yanir_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-yanir-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — י. יניר — ניקוי כימי",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-yanir_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-treitel",
    "name": "טרייטל — טיפול במים",
    "domain": "עיקור וחיטוי",
    "role": "ניקוי עמודות מים, אוסמוזה ומסננים לאוטוקלבים",
    "contact_person": "שירות טרייטל",
    "phone": "03-9221180",
    "can_wa": false,
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13"
    ],
    "docs": [
      {
        "doc_id": "doc-v-treitel-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — טרייטל — טיפול במים",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-treitel_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-treitel-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — טרייטל — טיפול במים",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-treitel_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-yagev",
    "name": "יגב (Miele)",
    "domain": "עיקור וחיטוי",
    "role": "מכונות שטיפה וחיטוי MIELE — מוקד שירות ותחזוקה שנתית",
    "contact_person": "שפיר – שטח (054-6860902)",
    "phone": "09-8654545",
    "can_wa": true,
    "eq_ids": [
      "ML-01",
      "ML-02",
      "ML-03"
    ],
    "docs": [
      {
        "doc_id": "doc-v-yagev-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — יגב (Miele)",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-yagev_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-yagev-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — יגב (Miele)",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-yagev_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-yeruham",
    "name": "אוטומציה ירוחם",
    "domain": "תשתיות",
    "role": "מדחסי אוויר טכני ורפואי (טיפולי 4,000 / 8,000 שעות)",
    "contact_person": "מוקד אוטומציה ירוחם",
    "phone": "073-2606400",
    "can_wa": false,
    "eq_ids": [
      "CMP-01",
      "CMP-02",
      "PMP-HW-01"
    ],
    "docs": [
      {
        "doc_id": "doc-v-yeruham-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — אוטומציה ירוחם",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-yeruham_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-yeruham-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — אוטומציה ירוחם",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-yeruham_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-zohar",
    "name": "זוהר דליה (LAMBER)",
    "domain": "מחלקות",
    "role": "שוטפי סירים SABRA JT-50 / LY-50 (20 מחלקות)",
    "contact_person": "שירות זוהר דליה",
    "phone": "04-9897240",
    "can_wa": false,
    "eq_ids": [
      "BDP-CARD"
    ],
    "docs": [
      {
        "doc_id": "doc-v-zohar-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — זוהר דליה (LAMBER)",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-zohar_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-zohar-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — זוהר דליה (LAMBER)",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-zohar_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-electra",
    "name": "אלקטרה מעליות",
    "domain": "מעליות ומעלונים",
    "role": "18 מעליות (כירורגי, אספקה, אשפוז, שיקום לב, מבנה 400)",
    "contact_person": "מוקד חירום 24/7",
    "phone": "1-800-43-43-43",
    "can_wa": false,
    "eq_ids": [
      "ELV-MAIN"
    ],
    "docs": [
      {
        "doc_id": "doc-v-electra-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — אלקטרה מעליות",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-electra_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-electra-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — אלקטרה מעליות",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-electra_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-niga",
    "name": "ניגא שף",
    "domain": "מטבח",
    "role": "תנורי RATIONAL ומסועי BLANCO במטבח המרכזי",
    "contact_person": "שירות ניגא שף",
    "phone": "09-8301001",
    "can_wa": false,
    "eq_ids": [
      "KIT-RAT-01"
    ],
    "docs": [
      {
        "doc_id": "doc-v-niga-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — ניגא שף",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-niga_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-niga-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — ניגא שף",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-niga_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-golan",
    "name": "שירותי גולן",
    "domain": "מטבח",
    "role": "מדיח כלים מרכזי ומדיחי תבניות",
    "contact_person": "טכנאי שירות גולן",
    "phone": "053-9425994",
    "can_wa": true,
    "eq_ids": [
      "KIT-DISH-01"
    ],
    "docs": [
      {
        "doc_id": "doc-v-golan-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — שירותי גולן",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-golan_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-golan-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — שירותי גולן",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-golan_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-metzger",
    "name": "א-מצגר (HOBART)",
    "domain": "מטבח",
    "role": "מיקסרים HOBART וציוד עיבוד מטבח",
    "contact_person": "א-מצגר שירות",
    "phone": "050-7400314",
    "can_wa": true,
    "eq_ids": [
      "KIT-HOB-01"
    ],
    "docs": [
      {
        "doc_id": "doc-v-metzger-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — א-מצגר (HOBART)",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-metzger_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-metzger-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — א-מצגר (HOBART)",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-metzger_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-yoel",
    "name": "יואל — ציוד חימום",
    "domain": "מחלקות",
    "role": "טרמינלים ועגלות חימום אוכל למחלקות",
    "contact_person": "יואל",
    "phone": "050-3390917",
    "can_wa": true,
    "eq_ids": [
      "BEDS-ALL",
      "TRM-OR"
    ],
    "docs": [
      {
        "doc_id": "doc-v-yoel-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — יואל — ציוד חימום",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-yoel_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-yoel-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — יואל — ציוד חימום",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-yoel_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-01",
    "name": "אלקטרה – תעמל מזרע",
    "domain": "מעליות ומעלונים",
    "role": "3 מעלונים (רמפה -2, טקסטיל, מטבח)",
    "contact_person": "",
    "phone": "1-800-656-365",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-01-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — אלקטרה – תעמל מזרע",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-01_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-01-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — אלקטרה – תעמל מזרע",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-01_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-02",
    "name": "KONE",
    "domain": "מעליות ומעלונים",
    "role": "3 מעליות מרפאות חוץ",
    "contact_person": "",
    "phone": "09-8303030",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-02-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — KONE",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-02_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-02-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — KONE",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-02_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-03",
    "name": "לדיקו",
    "domain": "מעליות ומעלונים",
    "role": "3 מעליות מרכז שיקום",
    "contact_person": "",
    "phone": "03-9630000",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-03-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — לדיקו",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-03_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-03-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — לדיקו",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-03_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-04",
    "name": "טיסנקרופ",
    "domain": "מעליות ומעלונים",
    "role": "מעלית מחלקת נשים",
    "contact_person": "",
    "phone": "03-9434100",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-04-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — טיסנקרופ",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-04_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-04-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — טיסנקרופ",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-04_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-05",
    "name": "שינדלר",
    "domain": "מעליות ומעלונים",
    "role": "3 מעליות פגייה",
    "contact_person": "",
    "phone": "תיאום דרך מנהל תחום",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-05-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — שינדלר",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-05_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-05-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — שינדלר",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-05_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-06",
    "name": "כפיר",
    "domain": "מעליות ומעלונים",
    "role": "2 מעליות בניין אשפוז",
    "contact_person": "",
    "phone": "תיאום דרך מנהל תחום",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-06-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — כפיר",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-06_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-06-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — כפיר",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-06_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-07",
    "name": "Tuttnauer (מטבח חלב)",
    "domain": "עיקור וחיטוי",
    "role": "מכונות שטיפת בקבוקים",
    "contact_person": "",
    "phone": "02-9904690",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-07-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — Tuttnauer (מטבח חלב)",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-07_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-07-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — Tuttnauer (מטבח חלב)",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-07_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-08",
    "name": "Steelco",
    "domain": "עיקור וחיטוי",
    "role": "ארונות ייבוש ומכונת שטיפה חדר ניתוח",
    "contact_person": "",
    "phone": "תיאום דרך מנהל תחום",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-08-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — Steelco",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-08_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-08-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — Steelco",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-08_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-09",
    "name": "HAWO",
    "domain": "עיקור וחיטוי",
    "role": "אוטמי שקיות",
    "contact_person": "",
    "phone": "תיאום דרך מנהל תחום",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-09-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — HAWO",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-09_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-09-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — HAWO",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-09_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-10",
    "name": "קירוסקאי-פלבם",
    "domain": "מטבח",
    "role": "תנור חלבי, קונדיטוריה ומסועים",
    "contact_person": "",
    "phone": "03-6533333",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-10-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — קירוסקאי-פלבם",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-10_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-10-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — קירוסקאי-פלבם",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-10_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-11",
    "name": "סנו",
    "domain": "מטבח",
    "role": "משאבות מינון סבון",
    "contact_person": "",
    "phone": "050-8333024",
    "can_wa": true,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-11-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — סנו",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-11_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-11-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — סנו",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-11_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-12",
    "name": "נירומטל",
    "domain": "מטבח",
    "role": "מכונות לקילוף ירקות",
    "contact_person": "",
    "phone": "08-6751292",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-12-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — נירומטל",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-12_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-12-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — נירומטל",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-12_2025.pdf",
        "verified": true
      }
    ]
  },
  {
    "vendor_id": "v-13",
    "name": "שאלת",
    "domain": "מטבח",
    "role": "מכונת קיצוץ ירקות גדולה",
    "contact_person": "",
    "phone": "03-9603977",
    "can_wa": false,
    "eq_ids": [],
    "docs": [
      {
        "doc_id": "doc-v-13-2026",
        "year": 2026,
        "title": "אישור ספק מורשה שנתי 2026 — שאלת",
        "expiry_date": "2026-12-31",
        "file_label": "auth_v-13_2026.pdf",
        "verified": true
      },
      {
        "doc_id": "doc-v-13-2025",
        "year": 2025,
        "title": "אישור ספק מורשה שנתי 2025 — שאלת",
        "expiry_date": "2025-12-31",
        "file_label": "auth_v-13_2025.pdf",
        "verified": true
      }
    ]
  }
];

export const SEED_DEPARTMENTS: DepartmentContact[] = [
  {
    "dept_id": "dept-steril",
    "name": "אספקה סטרילית",
    "building": "בניין כירורגי — קומה 1-",
    "head_name": "מנהל/ת אספקה סטרילית",
    "head_nurse": "אחות אחראית עיקור",
    "ext": "4120",
    "phone": "08-6745120",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "SG-11",
      "US-80-1",
      "US-80-2",
      "US-RED-1",
      "ML-01",
      "ML-02",
      "ML-03",
      "DRY-STERIL"
    ],
    "beds_summary": "אוטוקלבים 11–13, Miele 1–3, אולטרסוניק"
  },
  {
    "dept_id": "dept-or",
    "name": "חדרי ניתוח",
    "building": "בניין כירורגי — קומה 1",
    "head_name": "מנהל/ת מערך חדרי ניתוח",
    "head_nurse": "אחות אחראית חדרי ניתוח",
    "ext": "4200",
    "phone": "08-6745200",
    "eq_ids": [
      "AC-OR-01"
    ],
    "beds_summary": "אוטוקלב חדר ניתוח, מכונת שטיפה Steelco, טרמינלים"
  },
  {
    "dept_id": "dept-kitchen",
    "name": "מטבח מרכזי",
    "building": "בניין שירותים ותפעול",
    "head_name": "מנהל המטבח המרכזי",
    "head_nurse": "אחראי משמרת תזונה",
    "ext": "4310",
    "phone": "08-6745310",
    "eq_ids": [
      "KIT-RAT-01",
      "KIT-DISH-01",
      "KIT-HOB-01",
      "TRM-OR"
    ],
    "beds_summary": "תנורי Rational, מדיחים, מיקסרים, עגלות חימום"
  },
  {
    "dept_id": "dept-energy",
    "name": "חדר אנרגיה ותשתיות",
    "building": "מרתף B / בית מדחסים",
    "head_name": "שמעון — מנהל תחום",
    "head_nurse": "מוקד 106 / תורן (4507)",
    "ext": "4507",
    "phone": "08-6745507",
    "eq_ids": [
      "CMP-01",
      "CMP-02",
      "PMP-HW-01",
      "ELV-MAIN"
    ],
    "beds_summary": "מדחסי אוויר רפואיים, משאבות מים חמים, מעליות"
  },
  {
    "dept_id": "dept-dental",
    "name": "מרפאת שיניים",
    "building": "מרפאות חוץ",
    "head_name": "מנהל/ת מרפאת שיניים",
    "head_nurse": "אחות אחראית מרפאה",
    "ext": "4415",
    "phone": "08-6745415",
    "eq_ids": [
      "AC-DN-01",
      "AC-DN-02"
    ],
    "beds_summary": "אוטוקלבים מרפאת שיניים (ילדים + מבוגרים)"
  },
  {
    "dept_id": "dept-cardio",
    "name": "מערך קרדיולוגי",
    "building": "בניין אשפוז מרכזי",
    "head_name": "מנהל המערך הקרדיולוגי",
    "head_nurse": "אחות אחראית קרדיולוגיה",
    "ext": "4610",
    "phone": "08-6745610",
    "eq_ids": [
      "BDP-CARD"
    ],
    "beds_summary": "1 מיטה חשמלית, 4 מיטות בדיקה, שוטף סירים"
  },
  {
    "dept_id": "dept-icu",
    "name": "טיפול נמרץ כללי",
    "building": "בניין כירורגי — קומה 2",
    "head_name": "מנהל/ת טיפול נמרץ",
    "head_nurse": "אחות אחראית טיפול נמרץ",
    "ext": "4620",
    "phone": "08-6745620",
    "eq_ids": [
      "BEDS-ALL"
    ],
    "beds_summary": "מיטות טיפול נמרץ, מנופי הרמה, טרמינלים"
  },
  {
    "dept_id": "dept-rehab",
    "name": "מרכז שיקום ואורתופדיה",
    "building": "בניין שיקום",
    "head_name": "מנהל/ת מחלקת שיקום",
    "head_nurse": "אחות אחראית שיקום",
    "ext": "4650",
    "phone": "08-6745650",
    "eq_ids": [
      "HST-REHAB"
    ],
    "beds_summary": "מנופי הרמת אדם, 3 מעליות, שוטפי סירים"
  },
  {
    "dept_id": "dept-nicu",
    "name": "פגייה ומטבח חלב",
    "building": "בניין נשים ויולדות",
    "head_name": "מנהל/ת מחלקת פגייה",
    "head_nurse": "אחות אחראית פגייה",
    "ext": "4680",
    "phone": "08-6745680",
    "eq_ids": [],
    "beds_summary": "מכונות שטיפת בקבוקים, עריסות, 3 מעליות"
  },
  {
    "dept_id": "dept-b-1",
    "name": "לב ביניים",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת לב ביניים",
    "head_nurse": "אחות אחראית לב ביניים",
    "ext": "4710",
    "phone": "08-6744710",
    "eq_ids": [],
    "beds_summary": "13 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 13)"
  },
  {
    "dept_id": "dept-b-2",
    "name": "כלי דם / דופלקס",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת כלי דם / דופלקס",
    "head_nurse": "אחות אחראית כלי דם / דופלקס",
    "ext": "4715",
    "phone": "08-6744715",
    "eq_ids": [],
    "beds_summary": "0 מיטות חשמליות · 3 בדיקה · 0 עריסות (סה״כ 3)"
  },
  {
    "dept_id": "dept-b-3",
    "name": "גריאטריה",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת גריאטריה",
    "head_nurse": "אחות אחראית גריאטריה",
    "ext": "4720",
    "phone": "08-6744720",
    "eq_ids": [],
    "beds_summary": "24 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 24)"
  },
  {
    "dept_id": "dept-b-4",
    "name": "פנימית א׳",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת פנימית א׳",
    "head_nurse": "אחות אחראית פנימית א׳",
    "ext": "4725",
    "phone": "08-6744725",
    "eq_ids": [],
    "beds_summary": "24 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 24)"
  },
  {
    "dept_id": "dept-b-5",
    "name": "פנימית ב׳",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת פנימית ב׳",
    "head_nurse": "אחות אחראית פנימית ב׳",
    "ext": "4730",
    "phone": "08-6744730",
    "eq_ids": [],
    "beds_summary": "32 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 32)"
  },
  {
    "dept_id": "dept-b-6",
    "name": "פנימית ג׳",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת פנימית ג׳",
    "head_nurse": "אחות אחראית פנימית ג׳",
    "ext": "4735",
    "phone": "08-6744735",
    "eq_ids": [],
    "beds_summary": "41 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 41)"
  },
  {
    "dept_id": "dept-b-7",
    "name": "פנימית ד׳",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת פנימית ד׳",
    "head_nurse": "אחות אחראית פנימית ד׳",
    "ext": "4740",
    "phone": "08-6744740",
    "eq_ids": [],
    "beds_summary": "17 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 17)"
  },
  {
    "dept_id": "dept-b-8",
    "name": "פנימית ה׳",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת פנימית ה׳",
    "head_nurse": "אחות אחראית פנימית ה׳",
    "ext": "4745",
    "phone": "08-6744745",
    "eq_ids": [],
    "beds_summary": "33 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 33)"
  },
  {
    "dept_id": "dept-b-9",
    "name": "נוירולוגיה",
    "building": "בניין אשפוז",
    "head_name": "מנהל/ת נוירולוגיה",
    "head_nurse": "אחות אחראית נוירולוגיה",
    "ext": "4750",
    "phone": "08-6744750",
    "eq_ids": [],
    "beds_summary": "16 מיטות חשמליות · 0 בדיקה · 0 עריסות (סה״כ 16)"
  }
];

export const SEED_EQUIPMENT: Equipment[] = [
  {
    "eq_id": "AC-11",
    "serial": "17120550",
    "qr_code": "MX-AC-11-17120550",
    "name": "אוטוקלב Tuttnauer מס׳ 11",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer",
      "v-treigerman",
      "v-yanir",
      "v-treitel"
    ],
    "status": "active",
    "volume": "1,000 ליטר",
    "paired_unit": "מחולל קיטור Tuttnauer מס׳ 11 (סידורי 14081246)",
    "notes": "ולידציה כל 12 חודשים, ניקוי כימי נובמבר, בדיקת מהנדס בודק כל 14 חודשים",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי כל 12 חודשים ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים כל 12 חודשים ע״י טרייטל, בדיקת בטיחות ע״י בודק מוסמך כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-q"
  },
  {
    "eq_id": "AC-12",
    "serial": "14050502",
    "qr_code": "MX-AC-12-14050502",
    "name": "אוטוקלב Tuttnauer מס׳ 12",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer",
      "v-treigerman",
      "v-yanir",
      "v-treitel"
    ],
    "status": "active",
    "volume": "1,000 ליטר",
    "paired_unit": "מחולל קיטור Tuttnauer מס׳ 12 (סידורי 17071717)",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי כל 12 חודשים ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים כל 12 חודשים ע״י טרייטל, בדיקת בטיחות ע״י בודק מוסמך כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-m"
  },
  {
    "eq_id": "AC-13",
    "serial": "14050500",
    "qr_code": "MX-AC-13-14050500",
    "name": "אוטוקלב Tuttnauer מס׳ 13",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer",
      "v-treigerman",
      "v-yanir",
      "v-treitel"
    ],
    "status": "maintenance",
    "volume": "1,000 ליטר",
    "paired_unit": "מחולל קיטור Tuttnauer מס׳ 13 (סידורי 1303713)",
    "notes": "החלפת אטם דלת מתוכננת וביקורת חודשית",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי כל 12 חודשים ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים כל 12 חודשים ע״י טרייטל, בדיקת בטיחות ע״י בודק מוסמך כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-m"
  },
  {
    "eq_id": "AC-OR-01",
    "serial": "18030131",
    "qr_code": "MX-AC-OR-18030131",
    "name": "אוטוקלב חדר ניתוח",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "חדרי ניתוח",
    "dept_id": "dept-or",
    "vendor_ids": [
      "v-tuttnauer",
      "v-treigerman"
    ],
    "status": "active",
    "volume": "500 ליטר",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים (טרייטל), בדיקת בטיחות כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-m"
  },
  {
    "eq_id": "AC-DN-01",
    "serial": "FD27B2511191",
    "qr_code": "MX-AC-DN-01",
    "name": "אוטוקלב מרפאת שיניים — ילדים",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "מרפאת שיניים",
    "dept_id": "dept-dental",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "volume": "שולחני",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים (טרייטל), בדיקת בטיחות כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-m"
  },
  {
    "eq_id": "AC-DN-02",
    "serial": "23091223",
    "qr_code": "MX-AC-DN-02",
    "name": "אוטוקלב מרפאת שיניים — מבוגרים",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "מרפאת שיניים",
    "dept_id": "dept-dental",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "volume": "שולחני",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים (טרייטל), בדיקת בטיחות כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-m"
  },
  {
    "eq_id": "SG-11",
    "serial": "14081246",
    "qr_code": "MX-SG-11-14081246",
    "name": "מחולל קיטור Tuttnauer מס׳ 11",
    "category": "עיקור וחיטוי",
    "group": "אוטוקלבים",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer",
      "v-treigerman",
      "v-yanir"
    ],
    "status": "active",
    "paired_unit": "אוטוקלב Tuttnauer מס׳ 11 (AC-11)",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "פריקת שסתום הבטיחות (הרמת ידית כלפי מעלה מספר שניות), שימון צירים ופיני דלת, בדיקת הזנות מים / קיטור / אוויר."
      },
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "ניקוי מסנני מים בקווי הצנרת (כאשר האוטוקלב כבוי), בדיקת חיבורי צנרת והידוק למניעת דליפות."
      },
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר (אספקה סטרילית וחדר ניתוח), ניקוז מים ממחולל הקיטור וניקוי אלקטרודות."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "ולידציה כל 12 חודשים (דצמבר), ניקוי כימי ע״י חברת י. יניר (נובמבר), ניקוי מסנני עמודות מים (טרייטל), בדיקת בטיחות כל 14 חודשים."
      }
    ],
    "template_id": "autoclave-y"
  },
  {
    "eq_id": "US-80-1",
    "serial": "1809210KJ034",
    "qr_code": "MX-US80-1",
    "name": "אמבטיית אולטרסוניק Steelco US-80 מס׳ 1",
    "category": "עיקור וחיטוי",
    "group": "אולטרסוניק",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מתמרים, בדיקת תדר אולטרסוניק, בדיקת משאבות מינון וניקוז, בדיקת גופי חימום וחיישן טמפרטורה."
      }
    ],
    "template_id": "us80"
  },
  {
    "eq_id": "US-80-2",
    "serial": "1809210EY023",
    "qr_code": "MX-US80-2",
    "name": "אמבטיית אולטרסוניק Steelco US-80 מס׳ 2",
    "category": "עיקור וחיטוי",
    "group": "אולטרסוניק",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מתמרים, בדיקת תדר אולטרסוניק, בדיקת משאבות מינון וניקוז, בדיקת גופי חימום וחיישן טמפרטורה."
      }
    ],
    "template_id": "us80"
  },
  {
    "eq_id": "US-RED-1",
    "serial": "",
    "qr_code": "MX-US-RED-1",
    "name": "אמבטיית אולטרסוניק אדומה (דגם לעדכון)",
    "category": "עיקור וחיטוי",
    "group": "אולטרסוניק",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "notes": "נוסף לפי אישור מנהל — דגם ומספר סידורי לעדכון",
    "specs": [
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "ניקוי מתמרים, בדיקת תדר אולטרסוניק, בדיקת משאבות מינון וניקוז, בדיקת גופי חימום וחיישן טמפרטורה."
      }
    ],
    "template_id": "us80"
  },
  {
    "eq_id": "ML-01",
    "serial": "74404730",
    "qr_code": "MX-ML-01-74404730",
    "name": "מכונת שטיפה וחיטוי Miele מס׳ 1",
    "category": "עיקור וחיטוי",
    "group": "מכונות שטיפה MIELE",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-yagev"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "החלפת מסנן מים, בדיקה כללית (נזילות / רעשים / מכלי ביניים)."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "טיפול מונע שנתי ע״י חברת יגב כל 12 חודשים (ספטמבר)."
      }
    ],
    "template_id": "miele-q"
  },
  {
    "eq_id": "ML-02",
    "serial": "74378363",
    "qr_code": "MX-ML-02-74378363",
    "name": "מכונת שטיפה וחיטוי Miele מס׳ 2",
    "category": "עיקור וחיטוי",
    "group": "מכונות שטיפה MIELE",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-yagev"
    ],
    "status": "active",
    "notes": "",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "החלפת מסנן מים, בדיקה כללית (נזילות / רעשים / מכלי ביניים)."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "טיפול מונע שנתי ע״י חברת יגב כל 12 חודשים (ספטמבר)."
      }
    ],
    "template_id": "miele-q"
  },
  {
    "eq_id": "ML-03",
    "serial": "74378579",
    "qr_code": "MX-ML-03-74378579",
    "name": "מכונת שטיפה וחיטוי Miele מס׳ 3",
    "category": "עיקור וחיטוי",
    "group": "מכונות שטיפה MIELE",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-yagev"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "החלפת מסנן מים, בדיקה כללית (נזילות / רעשים / מכלי ביניים)."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "טיפול מונע שנתי ע״י חברת יגב כל 12 חודשים (ספטמבר)."
      }
    ],
    "template_id": "miele-y"
  },
  {
    "eq_id": "CMP-01",
    "serial": "KAESER-401",
    "qr_code": "MX-CMP-01",
    "name": "מדחס אוויר בורגי רפואי מס׳ 1",
    "category": "תשתיות ואנרגיה",
    "group": "מדחסי אוויר",
    "location": "בית מדחסים ראשי",
    "dept_id": "dept-energy",
    "vendor_ids": [
      "v-yeruham",
      "v-treigerman"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "בדיקת חיבורי צנרת והידוק למניעת דליפות, ניקוי צלעות מעבה ומסנן אוויר, בדיקת כניסה לעבודה/עצירה, ניקוז מים וברזים, רישום שעות עבודה (טיפול אוטומציה ירוחם 4000/8000 שע׳)."
      }
    ],
    "template_id": "compressors"
  },
  {
    "eq_id": "CMP-02",
    "serial": "KAESER-402",
    "qr_code": "MX-CMP-02",
    "name": "מדחס אוויר בורגי רפואי מס׳ 2 (גיבוי)",
    "category": "תשתיות ואנרגיה",
    "group": "מדחסי אוויר",
    "location": "בית מדחסים ראשי",
    "dept_id": "dept-energy",
    "vendor_ids": [
      "v-yeruham",
      "v-treigerman"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "בדיקת חיבורי צנרת והידוק למניעת דליפות, ניקוי צלעות מעבה ומסנן אוויר, בדיקת כניסה לעבודה/עצירה, ניקוז מים וברזים, רישום שעות עבודה (טיפול אוטומציה ירוחם 4000/8000 שע׳)."
      }
    ],
    "template_id": "compressors"
  },
  {
    "eq_id": "PMP-HW-01",
    "serial": "GRUNDFOS-B1",
    "qr_code": "MX-PMP-HW-01",
    "name": "מערך משאבות סחרור מים חמים — מרתף B",
    "category": "תשתיות ואנרגיה",
    "group": "משאבות מים חמים",
    "location": "חדר אנרגיה ומרתף B",
    "dept_id": "dept-energy",
    "vendor_ids": [
      "v-yeruham"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "בדיקת נזילות מים מהמשאבה, שמן סיכה על הברזים, סגירה/פתיחה של ברזים לפני ואחרי המשאבה, בדיקת תקינות מנומטר וניקוי סנן בקו מים."
      }
    ],
    "template_id": "pumps"
  },
  {
    "eq_id": "ELV-MAIN",
    "serial": "ELC-18-GRP",
    "qr_code": "MX-ELV-MAIN",
    "name": "מערך מעליות אשפוז וכירורגי (18 יח׳)",
    "category": "תשתיות ואנרגיה",
    "group": "מעליות ומעלונים",
    "location": "בנייני אשפוז, כירורגי ואספקה",
    "dept_id": "dept-energy",
    "vendor_ids": [
      "v-electra",
      "v-treigerman"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "טיפול מונע חודשי ע״י אלקטרה מעליות, בדיקת דלתות, טלפון חירום ותאורה."
      },
      {
        "freq": "חצי-שנתי",
        "level": "x",
        "text": "בדיקת מהנדס בודק מוסמך כל 6 חודשים."
      }
    ],
    "template_id": "hoists"
  },
  {
    "eq_id": "KIT-RAT-01",
    "serial": "RAT-SCC-201",
    "qr_code": "MX-KIT-RAT-01",
    "name": "תנורי RATIONAL קומבי-סטימר — מטבח מרכזי",
    "category": "מטבח והסעדה",
    "group": "ציוד מטבח",
    "location": "מטבח מרכזי",
    "dept_id": "dept-kitchen",
    "vendor_ids": [
      "v-niga"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "בדיקת תקינות למיקסרים, תנורים, מדיחי תבניות חלבי/בשרי, מסועים, מכונות קיצוץ/קילוף ושטיפת ירקות וסירי קיטור."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "בדיקת בטיחות שנתית ע״י בודק מוסמך כל 12 חודשים."
      }
    ],
    "template_id": "kitchen"
  },
  {
    "eq_id": "KIT-DISH-01",
    "serial": "GLN-MEIKO-01",
    "qr_code": "MX-KIT-DISH-01",
    "name": "מדיח כלים מרכזי ומדיחי תבניות",
    "category": "מטבח והסעדה",
    "group": "ציוד מטבח",
    "location": "מטבח מרכזי",
    "dept_id": "dept-kitchen",
    "vendor_ids": [
      "v-golan"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "בדיקת תקינות למיקסרים, תנורים, מדיחי תבניות חלבי/בשרי, מסועים, מכונות קיצוץ/קילוף ושטיפת ירקות וסירי קיטור."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "בדיקת בטיחות שנתית ע״י בודק מוסמך כל 12 חודשים."
      }
    ],
    "template_id": "kitchen"
  },
  {
    "eq_id": "KIT-HOB-01",
    "serial": "HOB-MX-60",
    "qr_code": "MX-KIT-HOB-01",
    "name": "מיקסרים תעשייתיים HOBART",
    "category": "מטבח והסעדה",
    "group": "ציוד מטבח",
    "location": "מטבח מרכזי",
    "dept_id": "dept-kitchen",
    "vendor_ids": [
      "v-metzger"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "בדיקת תקינות למיקסרים, תנורים, מדיחי תבניות חלבי/בשרי, מסועים, מכונות קיצוץ/קילוף ושטיפת ירקות וסירי קיטור."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "בדיקת בטיחות שנתית ע״י בודק מוסמך כל 12 חודשים."
      }
    ],
    "template_id": "kitchen"
  },
  {
    "eq_id": "BDP-CARD",
    "serial": "SABRA-JT50-04",
    "qr_code": "MX-BDP-CARD",
    "name": "שוטף סירים SABRA JT-50 — קרדיולוגיה",
    "category": "מחלקות ואשפוז",
    "group": "שוטפי סירים",
    "location": "מערך קרדיולוגי",
    "dept_id": "dept-cardio",
    "vendor_ids": [
      "v-zohar"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "הפעלה ובדיקת תקינות, חיזוק חיבורים בצנרת מים למניעת נזילות, בדיקת נזילות סבון ותקינות משאבת סבון."
      }
    ],
    "template_id": "bedpan"
  },
  {
    "eq_id": "BEDS-ALL",
    "serial": "BEDS-24-DEPTS",
    "qr_code": "MX-BEDS-ALL",
    "name": "מערך מיטות אשפוז חשמליות (24 מחלקות)",
    "category": "מחלקות ואשפוז",
    "group": "מיטות חשמליות",
    "location": "כלל מחלקות האשפוז",
    "dept_id": "dept-icu",
    "vendor_ids": [
      "v-yoel"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "תלת־חודשי",
        "level": "q",
        "text": "בדיקת מנועי הרמה, שלטים, מעצורי גלגלים, מעקות בטיחות וכבל הזנה."
      }
    ],
    "template_id": "beds"
  },
  {
    "eq_id": "HST-REHAB",
    "serial": "LIKO-RH-01",
    "qr_code": "MX-HST-REHAB",
    "name": "מנופי הרמת אדם — שיקום ואורתופדיה",
    "category": "מחלקות ואשפוז",
    "group": "מנופי הרמת אדם",
    "location": "מרכז שיקום ואורתופדיה",
    "dept_id": "dept-rehab",
    "vendor_ids": [
      "v-treigerman"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "חודשי",
        "level": "m",
        "text": "בדיקת תקינות המנוף למעלה/למטה ולצדדים, בדיקת תקינות המטען, בדיקת תקינות מפסק חירום."
      },
      {
        "freq": "חיצוני",
        "level": "x",
        "text": "בדיקת בטיחות שנתית ע״י בודק מוסמך כל 12 חודשים (יוני)."
      }
    ],
    "template_id": "hoists"
  },
  {
    "eq_id": "TRM-OR",
    "serial": "TRM-HEAT-12",
    "qr_code": "MX-TRM-OR",
    "name": "טרמינלים ועגלות חימום אוכל למחלקות",
    "category": "מחלקות ואשפוז",
    "group": "טרמינלים",
    "location": "מטבח מרכזי ומחלקות",
    "dept_id": "dept-kitchen",
    "vendor_ids": [
      "v-yoel"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "רבעוני",
        "level": "q",
        "text": "בדיקת תקינות חימום/קירור, בדיקת התאמת תוכניות עבודה לפי שעות בפועל (בוקר/צהריים/ערב), הכנסת/הוצאת עגלות ובדיקת אטמים."
      }
    ],
    "template_id": "terminals"
  },
  {
    "eq_id": "DRY-STERIL",
    "serial": "STEELCO-DRY-01",
    "qr_code": "MX-DRY-STERIL",
    "name": "ארונות ייבוש כלים — אספקה סטרילית",
    "category": "עיקור וחיטוי",
    "group": "ארונות ייבוש",
    "location": "אספקה סטרילית",
    "dept_id": "dept-steril",
    "vendor_ids": [
      "v-tuttnauer"
    ],
    "status": "active",
    "specs": [
      {
        "freq": "שנתי",
        "level": "y",
        "text": "החלפת פילטר אוויר שנתי (יוני שבוע 4); מעקב החלפת פילטר HEPA כל 5 שנים."
      }
    ],
    "template_id": "dryers"
  }
];

export const SEED_TEMPLATES: InspectionTemplate[] = [
  {
    "template_id": "us80",
    "mode": "single_equipment",
    "tab": "אולטרסוניק",
    "title": "ביקורת אמבטיות אולטרסוניק",
    "frequency": "רבעוני",
    "items": [
      "אספקה סטרילית – אולטרסוניק Tuttnauer מס׳ 1",
      "אספקה סטרילית – אולטרסוניק Tuttnauer מס׳ 2",
      "אספקה סטרילית – אולטרסוניק Steelco מס׳ 3"
    ]
  },
  {
    "template_id": "bedpan",
    "mode": "fleet_round",
    "tab": "שטיפת סירים",
    "title": "ביקורת מכונות לשטיפת סירים",
    "frequency": "רבעוני",
    "items": [
      "פסיכיאטריה",
      "גריאטריה",
      "פנימית א׳",
      "פנימית ב׳",
      "פנימית ג׳",
      "פנימית ד׳",
      "נשים",
      "יולדות",
      "חדר לידה",
      "טיפול נמרץ לב",
      "אורולוגיה",
      "כירורגיה",
      "אורתופדיה",
      "ילדים"
    ]
  },
  {
    "template_id": "autoclave-m",
    "mode": "single_equipment",
    "tab": "אוטוקלבים חודשי",
    "title": "ביקורת אוטוקלבים ומחוללי קיטור",
    "frequency": "חודשי",
    "items": [
      "אספקה סטרילית – אוטוקלב 11",
      "אספקה סטרילית – אוטוקלב 12",
      "אספקה סטרילית – אוטוקלב 13",
      "חדר ניתוח – אוטוקלב 85 ליטר",
      "מרפאת שיניים בסיכון – אוטוקלב T-Top (ילדים)",
      "מרפאת שיניים בסיכון – אוטוקלב T-Edge (מבוגרים)"
    ]
  },
  {
    "template_id": "autoclave-q",
    "mode": "single_equipment",
    "tab": "אוטוקלבים רבעוני",
    "title": "ביקורת אוטוקלבים ומחוללי קיטור",
    "frequency": "רבעוני",
    "items": [
      "אספקה סטרילית – אוטוקלב 11",
      "אספקה סטרילית – אוטוקלב 12",
      "אספקה סטרילית – אוטוקלב 13",
      "חדר ניתוח – אוטוקלב 85 ליטר",
      "מרפאת שיניים בסיכון – אוטוקלב T-Top (ילדים)",
      "מרפאת שיניים בסיכון – אוטוקלב T-Edge (מבוגרים)"
    ]
  },
  {
    "template_id": "autoclave-y",
    "mode": "single_equipment",
    "tab": "אוטוקלבים שנתי",
    "title": "ביקורת אוטוקלבים ומחוללי קיטור",
    "frequency": "שנתי",
    "items": [
      "אספקה סטרילית – אוטוקלב 11",
      "אספקה סטרילית – אוטוקלב 12",
      "אספקה סטרילית – אוטוקלב 13",
      "חדר ניתוח – אוטוקלב 85 ליטר",
      "מרפאת שיניים בסיכון – אוטוקלב T-Top (ילדים)",
      "מרפאת שיניים בסיכון – אוטוקלב T-Edge (מבוגרים)"
    ]
  },
  {
    "template_id": "heating-carts",
    "mode": "fleet_round",
    "tab": "עגלות חימום",
    "title": "ביקורת עגלות חימום",
    "frequency": "רבעוני",
    "items": [
      "פנימית א׳ (×2)",
      "פנימית ב׳ (×2)",
      "פנימית ג׳ (×2)",
      "פנימית ד׳ (×2)",
      "פנימית ה׳ (×2)",
      "נוירולוגיה",
      "גריאטריה",
      "קרדיולוגיה",
      "עיניים",
      "אורתופדיה",
      "כירורגיה",
      "אורולוגיה (×2)",
      "ילדים",
      "מרכז שיקום (×2)"
    ]
  },
  {
    "template_id": "terminals",
    "mode": "fleet_round",
    "tab": "טרמינלים לחימום",
    "title": "ביקורת טרמינלים לחימום אוכל",
    "frequency": "רבעוני",
    "items": [
      "פנימית א׳",
      "פנימית ב׳",
      "פנימית ג׳",
      "פנימית ד׳ (×2)",
      "פנימית ה׳",
      "נוירולוגיה",
      "גריאטריה",
      "קרדיולוגיה",
      "עיניים",
      "אורתופדיה",
      "כירורגיה (×2)",
      "אורולוגיה (×2)",
      "ילדים",
      "מרכז שיקום"
    ]
  },
  {
    "template_id": "compressors",
    "mode": "single_equipment",
    "tab": "מדחסי אוויר",
    "title": "ביקורת מדחסי אוויר טכני",
    "frequency": "חודשי",
    "items": [
      "מאגר 300/600 (×2)",
      "טקסטיל",
      "מרפאת שיניים בסיכון (×2)",
      "תחבורה"
    ]
  },
  {
    "template_id": "beds",
    "mode": "fleet_round",
    "tab": "מיטות חשמליות",
    "title": "ביקורת מיטות חשמליות ולולים",
    "frequency": "רבעוני",
    "items": [
      "מערך קרדיולוגי (1 מיטות, 4 בדיקה)",
      "לב ביניים (13 מיטות)",
      "כלי דם / דופלקס (3 בדיקה)",
      "גריאטריה (24 מיטות)",
      "פנימית א׳ (24 מיטות)",
      "פנימית ב׳ (32 מיטות)",
      "פנימית ג׳ (41 מיטות)",
      "פנימית ד׳ (17 מיטות)",
      "פנימית ה׳ (33 מיטות)",
      "נוירולוגיה (16 מיטות)",
      "אורתופדיה (36 מיטות)",
      "מרכז שיקום (35 מיטות, 11 בדיקה)",
      "כירורגיה (36 מיטות)",
      "אורולוגיה (23 מיטות)"
    ]
  },
  {
    "template_id": "miele-q",
    "mode": "single_equipment",
    "tab": "MIELE רבעוני",
    "title": "ביקורת מכונות שטיפה MIELE",
    "frequency": "רבעוני",
    "items": [
      "אספקה סטרילית – מדיח 1",
      "אספקה סטרילית – מדיח 2",
      "אספקה סטרילית – מדיח 3"
    ]
  },
  {
    "template_id": "miele-y",
    "mode": "single_equipment",
    "tab": "MIELE שנתי",
    "title": "ביקורת מכונות שטיפה MIELE",
    "frequency": "חיצוני (שנתי)",
    "items": [
      "אספקה סטרילית – מדיח 1",
      "אספקה סטרילית – מדיח 2",
      "אספקה סטרילית – מדיח 3"
    ]
  },
  {
    "template_id": "pumps",
    "mode": "single_equipment",
    "tab": "משאבות מים חמים",
    "title": "ביקורת משאבות מים חמים",
    "frequency": "חודשי",
    "items": [
      "פסיכיאטריה",
      "גריאטריה (ישנה)",
      "פנימית ד׳ (×2)",
      "פנימית ה׳",
      "נוירולוגיה",
      "חדר ניתוח אשפוז יום (×2)",
      "נשים",
      "יולדות (×3)",
      "חדר לידה (×3)",
      "פגייה (ישנה)",
      "פגייה (חדשה)",
      "ביה״ס לאחיות (×2)",
      "מרפאות חוץ (×2)"
    ]
  },
  {
    "template_id": "hoists",
    "mode": "fleet_round",
    "tab": "מנופי הרמת אדם",
    "title": "ביקורת מנופי הרמת אדם",
    "frequency": "חודשי",
    "items": [
      "פנימית א׳",
      "פנימית ב׳",
      "פנימית ג׳",
      "פנימית ד׳",
      "פנימית ה׳",
      "נוירולוגיה",
      "גריאטריה",
      "קרדיולוגיה",
      "עיניים",
      "אורתופדיה",
      "כירורגיה (1 רצפתי + 4 תקרתיים)",
      "ילדים",
      "מרכז שיקום (4 ניידים + 2 תקרתיים)",
      "בריכת השיקום (הידראולי)"
    ]
  },
  {
    "template_id": "kitchen",
    "mode": "fleet_round",
    "tab": "ציוד מטבח",
    "title": "ביקורת ציוד מטבח מרכזי",
    "frequency": "רבעוני",
    "items": [
      "סירי קיטור רגילים (×5)",
      "סירי קיטור חשמליים (×2)",
      "תנורים – בשרי (×3)",
      "תנורים – חלבי (×2)",
      "תנורים – קונדיטוריה (×2)",
      "מדיח תבניות – בשרי",
      "מדיח תבניות – חלבי",
      "מיקסרים HOBART (בשרי / חלבי / קונדיטוריה)",
      "מכונות לקילוף ירקות (×2)",
      "ג׳קוזי לשטיפת ירקות",
      "מכונות לקיצוץ ירקות (×6)",
      "מסוע פס חלוקת אוכל",
      "מסוע כלים דו־כיווני (בשרי / חלבי)"
    ]
  },
  {
    "template_id": "dryers",
    "mode": "single_equipment",
    "tab": "ארונות ייבוש",
    "title": "ביקורת ארונות ייבוש Steelco",
    "frequency": "שנתי",
    "items": [
      "אספקה סטרילית – ארון ייבוש Steelco מס׳ 1",
      "אספקה סטרילית – ארון ייבוש Steelco מס׳ 2"
    ]
  }
];

export const SEED_SCHEDULES: MaintenanceSchedule[] = [
  {
    "sched_id": "sch-01",
    "eq_id": "US-80-1",
    "title": "ביקורת תלת־חודשית — אולטרסוניק Steelco US-80 מס׳ 1",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2026-12-19",
    "template_id": "us80",
    "assigned_to": "u-yossi",
    "notes": "חרג ממועד היעד — נדרש ביצוע, חתימה דיגיטלית ותיוק לשחרור ההתראה"
  },
  {
    "sched_id": "sch-02",
    "eq_id": "AC-13",
    "title": "ביקורת חודשית — אוטוקלב Tuttnauer מס׳ 13",
    "type": "internal",
    "frequency": "חודשי",
    "frequency_days": 30,
    "next_due_date": "2026-12-21",
    "template_id": "autoclave-m",
    "assigned_to": "u-adir",
    "notes": "פריקת שסתום בטיחות, שימון פיני דלת ובדיקת הזנות"
  },
  {
    "sched_id": "sch-03",
    "eq_id": "AC-11",
    "title": "ביקורת תלת־חודשית — אוטוקלב Tuttnauer מס׳ 11",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2026-12-23",
    "template_id": "autoclave-q",
    "assigned_to": "u-yossi",
    "notes": "ניקוי מסנני מים בקווי צנרת כשהאוטוקלב כבוי והידוק מחברים"
  },
  {
    "sched_id": "sch-04",
    "eq_id": "CMP-01",
    "title": "ביקורת חודשית — מדחסי אוויר רפואיים",
    "type": "internal",
    "frequency": "חודשי",
    "frequency_days": 30,
    "next_due_date": "2026-12-24",
    "template_id": "compressors",
    "assigned_to": "u-adir",
    "notes": "בדיקת לחץ עבודה, נקודת טל במייבש, מפלס שמן וניקוז קונדנסט"
  },
  {
    "sched_id": "sch-05",
    "eq_id": "AC-11",
    "title": "ולידציה שנתית — אוטוקלבים 11/12/13 (Tuttnauer)",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2026-12-27",
    "vendor_id": "v-tuttnauer",
    "template_id": "autoclave-y",
    "assigned_to": "u-shimon",
    "notes": "תיאום חיצוני מול מוקד Tuttnauer וליווי טכנאי מחלקה"
  },
  {
    "sched_id": "sch-06",
    "eq_id": "KIT-RAT-01",
    "title": "ביקורת רבעונית — ציוד מטבח מרכזי (תנורים ומדיחים)",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2026-12-29",
    "template_id": "kitchen",
    "assigned_to": "u-yossi",
    "notes": "בדיקת תנורי RATIONAL, מדיחים, קווי הגשה ומשאבות סבון"
  },
  {
    "sched_id": "sch-07",
    "eq_id": "PMP-HW-01",
    "title": "ביקורת חודשית — משאבות מים חמים מרתף B",
    "type": "internal",
    "frequency": "חודשי",
    "frequency_days": 30,
    "next_due_date": "2026-12-30",
    "template_id": "pumps",
    "assigned_to": "u-haim",
    "notes": "בדיקת טמפרטורת סחרור, רעשים חריגים, אטמים והחלפת משאבה מובילה"
  },
  {
    "sched_id": "sch-08",
    "eq_id": "AC-12",
    "title": "בדיקת מהנדס בודק לכלי לחץ — אריה טרייגרמן",
    "type": "external",
    "frequency": "14 חודשים",
    "frequency_days": 420,
    "next_due_date": "2027-01-05",
    "vendor_id": "v-treigerman",
    "template_id": "autoclave-y",
    "assigned_to": "u-shimon",
    "notes": "בדיקת תסקיר בטיחות חובה ע״י מהנדס בודק מוסמך"
  },
  {
    "sched_id": "sch-09",
    "eq_id": "ML-01",
    "title": "ביקורת רבעונית — מכונות שטיפה Miele 1–3",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-01-12",
    "template_id": "miele-q",
    "assigned_to": "u-adir",
    "notes": "ניקוי מסננים, זרועות התזה ובדיקת משאבות מינון"
  },
  {
    "sched_id": "sch-10",
    "eq_id": "BDP-CARD",
    "title": "ביקורת רבעונית — שוטפי סירים SABRA (20 מחלקות)",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-01-18",
    "template_id": "bedpan",
    "assigned_to": "u-yossi",
    "notes": "בדיקת שסתום סולנואיד, אטם דלת וטמפרטורת חיטוי A0"
  },
  {
    "sched_id": "sch-11",
    "eq_id": "SG-11",
    "title": "ניקוי כימי שנתי — אוטוקלבים ומחוללי קיטור (י. יניר)",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-02-10",
    "vendor_id": "v-yanir",
    "template_id": "autoclave-y",
    "assigned_to": "u-shimon",
    "notes": "תיאום השבתה מדורגת מול אחות אחראית אספקה סטרילית"
  },
  {
    "sched_id": "sch-12",
    "eq_id": "HST-REHAB",
    "title": "ביקורת חודשית — מנופי הרמת אדם (שיקום)",
    "type": "internal",
    "frequency": "חודשי",
    "frequency_days": 30,
    "next_due_date": "2027-01-03",
    "template_id": "hoists",
    "assigned_to": "u-adir",
    "notes": "בדיקת רצועות הרמה, טעינת מצבר, לחצן חירום והורדה ידנית"
  },
  {
    "sched_id": "sch-13",
    "eq_id": "US-80-2",
    "title": "ביקורת תלת־חודשית — אולטרסוניק Steelco US-80 מס׳ 2",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-02-15",
    "scheduling_policy": "fixed_calendar",
    "template_id": "us80",
    "assigned_to": "u-yossi",
    "notes": "אושר ע״י מנהל תחום — טיפול תלת־חודשי"
  },
  {
    "sched_id": "sch-14",
    "eq_id": "US-RED-1",
    "title": "ביקורת תלת־חודשית — אולטרסוניק אדומה (דגם לעדכון)",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-02-15",
    "scheduling_policy": "fixed_calendar",
    "template_id": "us80",
    "assigned_to": "u-yossi",
    "notes": "אושר ע״י מנהל תחום — טיפול תלת־חודשי (דגם לעדכון)"
  },
  {
    "sched_id": "sch-15",
    "eq_id": "AC-OR-01",
    "title": "ניקוי כימי שנתי — אוטוקלב חדר ניתוח (גיבוי)",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-11-22",
    "scheduling_policy": "fixed_calendar",
    "vendor_id": "v-yanir",
    "template_id": "autoclave-y",
    "assigned_to": "u-shimon",
    "notes": "אוטוקלב גיבוי — ללא טיפול חודשי/רבעוני; ניקוי כימי שנתי חובה לפי נוהל"
  },
  {
    "sched_id": "sch-16",
    "eq_id": "AC-OR-01",
    "title": "ולידציה שנתית — אוטוקלב חדר ניתוח (גיבוי)",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-12-22",
    "scheduling_policy": "fixed_calendar",
    "vendor_id": "v-tuttnauer",
    "template_id": "autoclave-y",
    "assigned_to": "u-shimon",
    "notes": "אוטוקלב גיבוי — ללא טיפול חודשי/רבעוני; ולידציה שנתית חובה לפי נוהל"
  },
  {
    "sched_id": "sch-17",
    "eq_id": "ML-02",
    "title": "טיפול תלת־חודשי — מכונת שטיפה Miele מס׳ 2",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-01-12",
    "scheduling_policy": "fixed_calendar",
    "template_id": "miele-q",
    "assigned_to": "u-adir",
    "notes": "לפי לוח טיפולים שנתי: ינואר, אפריל, אוקטובר (שבוע 2)"
  },
  {
    "sched_id": "sch-18",
    "eq_id": "ML-02",
    "title": "טיפול שנתי חברת יגב — מכונת שטיפה Miele מס׳ 2",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-07-12",
    "scheduling_policy": "fixed_calendar",
    "vendor_id": "v-yagev",
    "template_id": "miele-y",
    "assigned_to": "u-shimon",
    "notes": "לפי לוח טיפולים שנתי: יולי (שבוע 2) — חברת יגב"
  },
  {
    "sched_id": "sch-19",
    "eq_id": "ML-03",
    "title": "טיפול תלת־חודשי — מכונת שטיפה Miele מס׳ 3",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-01-12",
    "scheduling_policy": "fixed_calendar",
    "template_id": "miele-q",
    "assigned_to": "u-adir",
    "notes": "לפי לוח טיפולים שנתי: ינואר, אפריל, אוקטובר (שבוע 2)"
  },
  {
    "sched_id": "sch-20",
    "eq_id": "ML-03",
    "title": "טיפול שנתי חברת יגב — מכונת שטיפה Miele מס׳ 3",
    "type": "external",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-07-12",
    "scheduling_policy": "fixed_calendar",
    "vendor_id": "v-yagev",
    "template_id": "miele-y",
    "assigned_to": "u-shimon",
    "notes": "לפי לוח טיפולים שנתי: יולי (שבוע 2) — חברת יגב"
  },
  {
    "sched_id": "sch-21",
    "eq_id": "DRY-STERIL",
    "title": "טיפול שנתי — ארונות ייבוש כלים (אספקה סטרילית)",
    "type": "internal",
    "frequency": "שנתי",
    "frequency_days": 365,
    "next_due_date": "2027-06-24",
    "scheduling_policy": "fixed_calendar",
    "template_id": "dryers",
    "assigned_to": "u-yossi",
    "notes": "לפי לוח טיפולים שנתי: יוני (שבוע 4)"
  },
  {
    "sched_id": "sch-22",
    "eq_id": "BEDS-ALL",
    "title": "סבב תלת־חודשי — מיטות אשפוז חשמליות",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-02-10",
    "scheduling_policy": "fixed_calendar",
    "template_id": "beds",
    "assigned_to": "u-haim",
    "notes": "לפי לוח טיפולים שנתי: פברואר, מאי, אוגוסט, נובמבר (שבוע 2)"
  },
  {
    "sched_id": "sch-23",
    "eq_id": "TRM-OR",
    "title": "סבב תלת־חודשי — עגלות חימום אוכל למחלקות",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-01-19",
    "scheduling_policy": "fixed_calendar",
    "template_id": "terminals",
    "assigned_to": "u-haim",
    "notes": "לפי לוח טיפולים שנתי: ינואר, אפריל, יולי, אוקטובר (שבוע 3)"
  },
  {
    "sched_id": "sch-24",
    "eq_id": "TRM-OR",
    "title": "סבב תלת־חודשי — טרמינלים למחלקות",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-03-24",
    "scheduling_policy": "fixed_calendar",
    "template_id": "terminals",
    "assigned_to": "u-haim",
    "notes": "לפי לוח טיפולים שנתי: מרץ, יוני, ספטמבר, דצמבר (שבוע 4)"
  },
  {
    "sched_id": "sch-25",
    "eq_id": "ELV-MAIN",
    "title": "בדיקת בטיחות חצי־שנתית — מעליות (בודק מוסמך)",
    "type": "external",
    "frequency": "חצי-שנתי",
    "frequency_days": 180,
    "next_due_date": "2027-01-15",
    "scheduling_policy": "fixed_calendar",
    "vendor_id": "v-treigerman",
    "template_id": "hoists",
    "assigned_to": "u-shimon",
    "notes": "לפי לוח טיפולים שנתי: ינואר ויולי (בודק מוסמך) — יש להחליף תבנית מ-hoists לתבנית מעליות ייעודית"
  },
  {
    "sched_id": "sch-26",
    "eq_id": "KIT-DISH-01",
    "title": "טיפול תלת־חודשי — מדיח כלים מרכזי ומדיחי תבניות",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-03-10",
    "scheduling_policy": "fixed_calendar",
    "template_id": "kitchen",
    "assigned_to": "u-yossi",
    "notes": "לפי לוח טיפולים שנתי: מרץ, יוני, ספטמבר, דצמבר (שבוע 2)"
  },
  {
    "sched_id": "sch-27",
    "eq_id": "KIT-HOB-01",
    "title": "טיפול תלת־חודשי — מיקסרים תעשייתיים HOBART",
    "type": "internal",
    "frequency": "רבעוני",
    "frequency_days": 90,
    "next_due_date": "2027-03-10",
    "scheduling_policy": "fixed_calendar",
    "template_id": "kitchen",
    "assigned_to": "u-yossi",
    "notes": "לפי לוח טיפולים שנתי: מרץ, יוני, ספטמבר, דצמבר (שבוע 2)"
  },
  {
    "sched_id": "sch-28",
    "eq_id": "CMP-02",
    "title": "ביקורת חודשית — מדחס אוויר בורגי רפואי מס׳ 2 (גיבוי)",
    "type": "internal",
    "frequency": "חודשי",
    "frequency_days": 30,
    "next_due_date": "2027-01-05",
    "scheduling_policy": "fixed_calendar",
    "template_id": "compressors",
    "assigned_to": "u-adir",
    "notes": "לפי לוח טיפולים שנתי: שבוע 1 בכל חודש"
  }
];

export const SEED_RECORDS: InspectionRecord[] = [
  {
    "insp_id": "insp-2024-001",
    "sched_id": "sch-06",
    "eq_id": "KIT-RAT-01",
    "template_id": "kitchen",
    "title": "ביקורת חודשית — ציוד מטבח מרכזי",
    "performed_by": "u-yossi",
    "performed_at": "2024-12-15",
    "results": [
      {
        "item": "תנורי RATIONAL — בדיקת אטם דלת וגופי חימום",
        "status": "ok"
      },
      {
        "item": "מדיח כלים מרכזי — טמפרטורת שטיפה והדחה",
        "status": "ok"
      },
      {
        "item": "מסועי BLANCO — מתיחת רצועה וניקוי גלגלות",
        "status": "ok"
      }
    ],
    "notes": "כלל הציוד תקין. בוצע ניקוי מסנני מים לתנור 2.",
    "signature_data_url": "",
    "status": "signed_archived",
    "archive_ref": "ARC-2024-1215"
  },
  {
    "insp_id": "insp-2025-042",
    "sched_id": "sch-03",
    "eq_id": "AC-11",
    "template_id": "autoclave-q",
    "title": "ביקורת תלת־חודשית — אוטוקלב Tuttnauer מס׳ 11",
    "performed_by": "u-adir",
    "performed_at": "2025-11-20",
    "results": [
      {
        "item": "ניקוי מסנני מים בקווי צנרת",
        "status": "ok"
      },
      {
        "item": "בדיקת חיבורי צנרת והידוק למניעת דליפות",
        "status": "ok"
      },
      {
        "item": "בדיקת תקינות מחולל קיטור מס׳ 11",
        "status": "ok"
      }
    ],
    "notes": "בוצע ללא חריגות. לחץ קיטור תקין 2.1 בר.",
    "signature_data_url": "",
    "status": "signed_archived",
    "archive_ref": "ARC-2025-1120"
  },
  {
    "insp_id": "insp-2026-088",
    "sched_id": "sch-04",
    "eq_id": "CMP-01",
    "template_id": "compressors",
    "title": "ביקורת חודשית — מדחסי אוויר רפואיים",
    "performed_by": "u-yossi",
    "performed_at": "2026-11-24",
    "results": [
      {
        "item": "לחץ עבודה 7.8 בר ותפקוד שסתום פריקה",
        "status": "ok"
      },
      {
        "item": "נקודת טל במייבש אוויר (+3°C)",
        "status": "ok"
      },
      {
        "item": "בדיקת מפלס שמן וניקוז קונדנסט",
        "status": "ok"
      }
    ],
    "notes": "מדחס 1 ומדחס 2 תקינים, הוחלף מדחס מוביל.",
    "signature_data_url": "",
    "status": "signed_archived",
    "archive_ref": "ARC-2026-1124"
  },
  {
    "insp_id": "insp-2026-091",
    "sched_id": "sch-01",
    "eq_id": "US-80-1",
    "template_id": "us80",
    "title": "ביקורת תלת־חודשית — אולטרסוניק Steelco US-80 מס׳ 1",
    "performed_by": "u-adir",
    "performed_at": "2026-09-18",
    "results": [
      {
        "item": "בדיקת מתמרים ותדר אולטרסוניק",
        "status": "ok"
      },
      {
        "item": "בדיקת משאבות מינון וניקוז",
        "status": "ok"
      },
      {
        "item": "בדיקת גופי חימום וחיישן טמפרטורה",
        "status": "ok"
      }
    ],
    "notes": "בדיקת נייר אלומיניום עברה בהצלחה.",
    "signature_data_url": "",
    "status": "signed_archived",
    "archive_ref": "ARC-2026-0918"
  }
];

export const SEED_FAULTS: FaultGuide[] = [
  {
    "fault_id": "flt-01",
    "eq_ids": [
      "ML-01",
      "ML-02",
      "ML-03"
    ],
    "model_type": "מכונה לשטיפת כלים Miele",
    "dept": "אספקה סטרילית",
    "code": "F2082 – Change coarse filter",
    "symptom": "המכונה מפסיקה את התהליך באמצע.",
    "steps": [
      "איפוס טיימר פילטרים:",
      "לחץ על 2 החיצים בו־זמנית עד Context menu.",
      "Change operation level → תוכנית D (קוד 8500).",
      "Programme overview → CHANGE-TA-COARSE.",
      "כפתור ירוק עד Programme finished.",
      "חזרה לתוכנית C (קוד 0000)."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-yagev"
  },
  {
    "fault_id": "flt-02",
    "eq_ids": [
      "ML-01",
      "ML-02",
      "ML-03"
    ],
    "model_type": "מכונה לשטיפת כלים Miele",
    "dept": "אספקה סטרילית",
    "code": "F2052 – Water Circulation HDW",
    "symptom": "המכונה מפסיקה את התהליך באמצע.",
    "steps": [
      "ניקיון לפילטרים בתוך המכונה, שטיפה היטב במים ולאחר מכן בלחץ אוויר, החזרת הפילטרים וביצוע תהליך חדש."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-yagev"
  },
  {
    "fault_id": "flt-03",
    "eq_ids": [
      "ML-01",
      "ML-02",
      "ML-03"
    ],
    "model_type": "מכונה לשטיפת כלים Miele",
    "dept": "אספקה סטרילית",
    "code": "2044",
    "symptom": "אין צריכת מים מטופלים.",
    "steps": [
      "בדיקת כניסת מים מטופלים המגיעים ממערכת האוסמוזה."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-yagev"
  },
  {
    "fault_id": "flt-04",
    "eq_ids": [
      "US-80-1",
      "US-80-2"
    ],
    "model_type": "אולטרה סוניק Steelco",
    "dept": "אספקה סטרילית",
    "code": "ALARM 17 – No Chemical",
    "symptom": "המכונה לא מאפשרת התחלת תהליך או נופלת באמצע בגלל חוסר נוזל ניקוי במיכל או חיישן שיצא מהמיכל.",
    "steps": [
      "בדוק מיכלי סבון וודא שמלאים.",
      "לחץ נורה אדומה (למטה).",
      "לחץ נורה ירוקה (אמצע).",
      "לחץ נורה ירוקה (למעלה).",
      "ברגע שיופיע DRAIN יבוצע איפוס והתוכנית תמשיך."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-05",
    "eq_ids": [
      "US-80-1",
      "US-80-2"
    ],
    "model_type": "אולטרה סוניק Steelco",
    "dept": "אספקה סטרילית",
    "code": "ALARM 61",
    "symptom": "המכונה לא מאפשרת התחלת תהליך או נופלת באמצע — בעיה ברגש גובה מים עליון.",
    "steps": [
      "בדוק כניסת מים חמים וקרים בקו הראשי.",
      "אדומה (למטה) → ירוקה (אמצע) → ירוקה (למעלה) עד DRAIN.",
      "אם לא עוזר — לפרק את הרגש, לנקות ולהחזיר."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-06",
    "eq_ids": [
      "US-80-1",
      "US-80-2"
    ],
    "model_type": "אולטרה סוניק Steelco",
    "dept": "אספקה סטרילית",
    "code": "ALARM 67",
    "symptom": "המכונה לא מאפשרת התחלת תהליך או נופלת באמצע, מים לא מתרוקנים — בעיה ברגש גובה מים תחתון.",
    "steps": [
      "בדוק כניסת מים חמים וקרים בקו הראשי.",
      "אדומה (למטה) → ירוקה (אמצע) → ירוקה (למעלה) עד DRAIN.",
      "אם לא עוזר — לפרק את הרגש, לנקות ולהחזיר."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-07",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "אולטרה סוניק (אדום)",
    "dept": "אספקה סטרילית",
    "code": "ERR-7",
    "symptom": "מים לא מתנקזים לאחר סיום תהליך P1.",
    "steps": [
      "הפעלת תוכנית ניקוז ע״י לחיצה על כפתור המינוס ואז START. לאחר הניקוז לחץ על הפלוס והחזר לתוכנית הניקוי P1."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-08",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "ERR-8",
    "symptom": "אין חשמל בלוח מחולל הקיטור.",
    "steps": [
      "בדוק מפסק ראשי בלוח ראשי במסדרון ובדוק תקינות גופי חימום במחולל."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-09",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "Drain is hot",
    "symptom": "אין אפשרות להתחיל תהליך חדש או לבצע החלפה של תוכנית קיימת.",
    "steps": [
      "לפתוח מעט את הברז של מחליף החום (רבע סיבוב)."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-10",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "ERR-10",
    "symptom": "בזמן סגירת הדלת אין וואקום באטם (Gasket), משאבת וואקום לא עובדת והדלת לא ננעלת.",
    "steps": [
      "לבדוק את המצוף החשמלי בניאגרה ולוודא שחיבורי החשמל שלו תקינים."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-11",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "ERR-11",
    "symptom": "משאבת מים אינה עובדת, מפלס מים נמוך בדוד מחולל הקיטור (במדיד), לחץ קיטור נמוך במחולל.",
    "steps": [
      "בדוק כמות מים בניאגרה + מצוף מכני, ובדוק שברז כניסת מים לניאגרה פתוח."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-12",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer מס׳ 11",
    "dept": "אספקה סטרילית",
    "code": "ERR-12",
    "symptom": "לחץ נמוך במעטפת והאוטוקלב נופל בזמן הפולסים.",
    "steps": [
      "לבדוק תקינות מיקרו סוויץ׳ בצד שמאל של הדלת."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-13",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "High Pressure / לחץ גבוה",
    "symptom": "התהליך עובר אך בייבוש מופיעה התראת לחץ גבוה.",
    "steps": [
      "לבדוק תקינות משאבת הוואקום ובנוסף לבדוק את אטם הדלת."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-14",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "ERR-14",
    "symptom": "הסטים יוצאים רטובים מאוד.",
    "steps": [
      "בדוק מפלס מים במדיד; אם עבר את הגובה יש לרוקן מעט את הדוד, להפעיל משאבת מים מחדש ולוודא שנעצרת בסיום המילוי."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-15",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב Tuttnauer",
    "dept": "אספקה סטרילית",
    "code": "ERR-15",
    "symptom": "רעש חזק וחריג ממשאבת הוואקום של מחולל הקיטור.",
    "steps": [
      "לבדוק שיש מים במיכל המים (ניאגרה)."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-16",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "מלחם שקיות HAWO",
    "dept": "אספקה סטרילית",
    "code": "ERR-16",
    "symptom": "שינוי/תיקון תאריך הטבעה על השקיות.",
    "steps": [
      "בדיקת הזנות חשמל ומים",
      "איפוס בקר ראשי ובדיקת חיישנים",
      "במידת הצורך פתיחת קריאה לספק המורשה"
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-17",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "מנוף תקרתי",
    "dept": "מרכז שיקום",
    "code": "F8",
    "symptom": "מנוף לא עולה ולא יורד.",
    "steps": [
      "משיכת לחצן חירום (חוט אדום) והחזרה לאחר מס׳ שניות.",
      "לחיצה פעמיים על לחצן האיפוס ולאח״כ לחצן סימן קריאה (!).",
      "לחיצה עד לאיפוס התקלה."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-18",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "מכונה לשטיפת בקבוקים Tuttnauer",
    "dept": "מטבח חלב",
    "code": "ERR-18",
    "symptom": "המכונה לא מאפשרת התחלת תהליך.",
    "steps": [
      "לחיצה על START + STOP בו־זמנית כ-10 שניות עד שנורית תקלה נכבית, לאחר מכן לחיצה על P2 ומיד על P1."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-19",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "מיטה חשמלית Hillrom דגם 900",
    "dept": "מיטות אשפוז חשמליות",
    "code": "נעילת ושחרור לחצנים",
    "symptom": "מיטה כביכול נעולה — סימן מנעול כתום/אדום בדופן או בשלט התפעול.",
    "steps": [
      "לנעילה/שחרור: לחיצה רצופה על לחצן המנעול (בלי לשחרר) + חץ האזור הרצוי."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-20",
    "eq_ids": [
      "KIT-RAT-01",
      "KIT-DISH-01"
    ],
    "model_type": "תנור קומבי",
    "dept": "מטבח",
    "code": "E-34 / תקלה 2",
    "symptom": "מנוע מניפה לא תקין.",
    "steps": [
      "החלפת מנוע מניפה."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-niga"
  },
  {
    "fault_id": "flt-21",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "טרמינל חימום אוכל",
    "dept": "מטבח",
    "code": "ERR-21",
    "symptom": "עגלה לא ננעלת בטרמינל.",
    "steps": [
      "לוודא שנורית אחת דולקת והשנייה מהבהבת בכרטיס צומת; גישור מגעים 8-9-10-11 בכרטיס מנוע חובק."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-22",
    "eq_ids": [
      "AC-11"
    ],
    "model_type": "מכונה לשטיפת כלים",
    "dept": "מטבח",
    "code": "ERR-22",
    "symptom": "המכונה ממשיכה למלא מים בלי הפסקה ויש גלישת מים ארוכה מדי.",
    "steps": [
      "ניקוז המכונה דרך כפתור ניקוז, פתיחת דלתות ופמפום מצופים + ניקיון סביבת המצוף. בחירום: עקיפת מצופים בניתוק חיבור 9 בבקר; ביטול חיישן דלת בקיצור חוטים. מהירות מסוע תקינה: F45 (שינוי ב-ENTER ארוך +/–)."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  },
  {
    "fault_id": "flt-23",
    "eq_ids": [
      "KIT-RAT-01",
      "KIT-DISH-01"
    ],
    "model_type": "תנור RATIONAL",
    "dept": "מטבח",
    "code": "E39",
    "symptom": "תקלת בקר / פוטנציומטר.",
    "steps": [
      "הפוטנציומטר של התנור בבקר אינו תקין — נדרש להחליף."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-niga"
  },
  {
    "fault_id": "flt-24",
    "eq_ids": [
      "KIT-RAT-01",
      "KIT-DISH-01"
    ],
    "model_type": "מדיח כלים",
    "dept": "מטבח",
    "code": "ERR-24",
    "symptom": "המדיח עוצר כל כמה שניות.",
    "steps": [
      "בדיקת תקינות עינית אלקטרונית הצמודה למותחן (אור אדום נדלק ונכבה = תקין); להחליף במידה ולא עובדת."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-niga"
  },
  {
    "fault_id": "flt-25",
    "eq_ids": [
      "BDP-CARD"
    ],
    "model_type": "שוטף סירים",
    "dept": "שוטף סירים",
    "code": "נורית ירוקה מרצדת",
    "symptom": "נורית ירוקה מרצדת.",
    "steps": [
      "חוסר סבון — להחליף מיכל סבון. אם התקלה נמשכת — להחליף מצוף."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-zohar"
  },
  {
    "fault_id": "flt-26",
    "eq_ids": [
      "BDP-CARD"
    ],
    "model_type": "שוטף סירים",
    "dept": "שוטף סירים",
    "code": "נורית ירוקה מהבהבת (ספר)",
    "symptom": "נורית ירוקה מהבהבת בסימון ספר.",
    "steps": [
      "תקלה במגנט דלת — לבדוק תקינות המגנט ולהחליף במידת הצורך."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-zohar"
  },
  {
    "fault_id": "flt-27",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "AC-OR-01"
    ],
    "model_type": "אוטוקלב שולחני",
    "dept": "מרפאת שיניים בסיכון",
    "code": "Fail",
    "symptom": "האוטוקלב מראה נורית Fail באדום.",
    "steps": [
      "כיבוי האוטוקלב מהמפסק הירוק ON/OFF ולאח״כ לחיצה בו־זמנית על STOP + ON עד להדלקה ואיפוס התקלה."
    ],
    "parts": [
      "מסנן כניסה",
      "אטם תקני"
    ],
    "escalation_vendor_id": "v-tuttnauer"
  }
];

export const SEED_SYSTEM_MODELS: SystemModel[] = [
  {
    "model_id": "mod-autoclave",
    "eq_ids": [
      "AC-11",
      "AC-12",
      "AC-13",
      "SG-11"
    ],
    "category": "עיקור וחיטוי",
    "title": "סימולטור מחזור עיקור בקיטור — אוטוקלב Tuttnauer",
    "subtitle": "הדמיה חיה של שלבי ואקום, חימום, עיקור ב-134°C, פליטה וייבוש",
    "simulator_kind": "autoclave",
    "description": "מודל אינטראקטיבי להדרכת טכנאים על קשר הגומלין בין מחולל הקיטור, שסתום ההזנה, תא העיקור, משאבת הוואקום ומעבה הפליטה.",
    "training_steps": [
      "שלב 1 — פרי-ואקום (Pre-Vacuum): משאבת הוואקום מפנה אוויר מהתא למניעת כיסי אוויר קרים.",
      "שלב 2 — הזנת קיטור וחימום: שסתום הקיטור נפתח עד הגעה ל-134°C ולחץ 2.1 בר.",
      "שלב 3 — החזקת עיקור (Sterilization Hold): שמירה מדויקת על טמפרטורה ולחץ למשך זמן המחזור.",
      "שלב 4 — פליטה וייבוש (Exhaust & Dry): פתיחת שסתום פליטה דרך מעבה וייבוש בוואקום עמוק."
    ],
    "safety_notes": [
      "אין לפרק מסנני מים או שסתום בטיחות כשהמכונה בלחץ או בטמפרטורה מעל 50°C.",
      "פריקת שסתום בטיחות חודשית מתבצעת בזהירות מרבית עם כפפות מגן ומשקפי מגן."
    ]
  },
  {
    "model_id": "mod-compressor",
    "eq_ids": [
      "CMP-01",
      "CMP-02"
    ],
    "category": "תשתיות ואנרגיה",
    "title": "סימולטור מערך אוויר דחוס רפואי וטכני",
    "subtitle": "זרימת אוויר ממדחס בורגי ← מייבש קירור ← מיכל אגירה ← רשת בית החולים",
    "simulator_kind": "compressor",
    "description": "הדמיית תפקוד מדחס מוביל ומדחס גיבוי, מעקב אחרי נקודת טל (Dew Point), לחץ קו 7.5–8.0 בר והזרקת תקלת נפילת לחץ להדרכה.",
    "training_steps": [
      "יניקת אוויר דרך מסנן יניקה ודחיסה בראש הבורגי ללחץ 8.0 בר.",
      "קירור וייבוש אוויר במייבש קירור לשמירה על נקודת טל של +3°C.",
      "סינון שמן וחלקיקים עדינים והזרמה למיכל האגירה ולמניפולד הראשי.",
      "במקרה נפילת לחץ מתחת ל-6.8 בר — מדחס הגיבוי נכנס אוטומטית לפעולה."
    ],
    "safety_notes": [
      "חובה לנקז קונדנסט ממיכל האגירה ולבדוק תקינות מלכודת מים אוטומטית.",
      "אין להשבית שני מדחסים במקביל ללא תיאום חירום מול חדר ניתוח ומוקד 106."
    ]
  },
  {
    "model_id": "mod-hotwater",
    "eq_ids": [
      "PMP-HW-01"
    ],
    "category": "תשתיות ואנרגיה",
    "title": "סימולטור מערכת סחרור מים חמים ומחליף חום",
    "subtitle": "לולאת Duty / Standby — בקרת טמפרטורה, ספיקה ומניעת לגיונלה",
    "simulator_kind": "hotwater",
    "description": "המחשה חיה של מערך משאבות סחרור כפולות במרתף B, מעבר אוטומטי למשאבת גיבוי ומעקב הפרשי טמפרטורה בין קו אספקה לקו חזרה.",
    "training_steps": [
      "המים מתחממים במחליף החום לטמפרטורת אספקה של 60°C.",
      "משאבת הסחרור הפעילה (Duty) מזרימה מים רציפים למחלקות האשפוז.",
      "טמפרטורת קו החזרה חייבת להישאר מעל 52°C למניעת התפתחות חיידקים.",
      "החלפה יזומה בין משאבה A למשאבה B מתבצעת מדי חודש לאיזון שעות מנוע."
    ],
    "safety_notes": [
      "וודא סגירת מגופים ופריקת לחץ לפני פירוק אטם מכני במשאבה."
    ]
  }
];
