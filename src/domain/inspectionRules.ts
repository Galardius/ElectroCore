import type {
  Equipment,
  EquipmentStatus,
  InspectionChecklistAnswer,
  InspectionRecord,
  InspectionResult,
  InspectionTemplate,
} from '../types/domain';

export interface InspectionValidationResult {
  valid: boolean;
  error?: string;
}

export function validateInspectionSubmission(
  answers: InspectionChecklistAnswer[],
  template: InspectionTemplate | undefined,
  hasSigned: boolean
): InspectionValidationResult {
  if (answers.length === 0) {
    return { valid: false, error: 'לא נמצאו סעיפי ביקורת בטופס.' };
  }

  if (answers.some((a) => a.status === 'pending')) {
    return {
      valid: false,
      error: 'חובה לסמן במפורש כל סעיף בביקורת (תקין / ליקוי / לא רלוונטי) לפני חתימה ותיוק.',
    };
  }

  // Decision 4: An inspection where 100% of items are NA cannot be completed
  if (answers.every((a) => a.status === 'na')) {
    return {
      valid: false,
      error: 'לא ניתן להשלים ולחתום על ביקורת שכל סעיפיה מסומנים כ"לא רלוונטי" (NA). יש לסמן לפחות סעיף אחד שנבדק.',
    };
  }

  // Template-configured mandatory / critical items (never invented autonomously)
  const mandatory = new Set<number>([
    ...(template?.mandatory_item_indices ?? []),
    ...(template?.critical_item_indices ?? []),
  ]);

  for (const idx of mandatory) {
    const ans = answers[idx];
    if (ans && ans.status === 'na') {
      return {
        valid: false,
        error: `סעיף ${idx + 1} מוגדר כסעיף חובה/קריטי בתבנית ואינו ניתן לסימון כ"לא רלוונטי".`,
      };
    }
  }

  // Optional template-configured NA justification
  if (template?.require_na_justification) {
    const missingJustificationIdx = answers.findIndex(
      (a) => a.status === 'na' && (!a.note || a.note.trim().length < 2)
    );
    if (missingJustificationIdx !== -1) {
      return {
        valid: false,
        error: `חובה להזין נימוק לסימון "לא רלוונטי" בסעיף ${missingJustificationIdx + 1}.`,
      };
    }
  }

  if (!hasSigned) {
    return {
      valid: false,
      error: 'חובה לחתום דיגיטלית לפני סגירת הטופס ותיוק בארכיון.',
    };
  }

  return { valid: true };
}

export function deriveInspectionResult(results: InspectionChecklistAnswer[]): InspectionResult {
  return results.some((r) => r.status === 'issue') ? 'passed_with_issues' : 'passed';
}

export function getRecordResult(record: Pick<InspectionRecord, 'result' | 'results'>): InspectionResult {
  if (record.result) return record.result;
  return deriveInspectionResult(record.results);
}

/**
 * Decision 3: Signing an inspection NEVER automatically restores equipment to 'active'.
 * - If issues were found: 'down' stays 'down'; 'active' / 'maintenance' moves to 'maintenance'.
 * - If passed: 'down' stays 'down', 'maintenance' stays 'maintenance', 'active' stays 'active'.
 * Return to Service must be performed via an explicit separate action.
 */
export function getEquipmentStatusAfterInspection(
  currentStatus: EquipmentStatus,
  result: InspectionResult
): EquipmentStatus {
  if (result === 'passed_with_issues') {
    return currentStatus === 'down' ? 'down' : 'maintenance';
  }
  return currentStatus;
}

/**
 * Resolves equipment matched to a template WITHOUT any equipment[0] fallback.
 */
export function resolveEquipmentCandidatesForTemplate(
  templateId: string,
  equipment: Equipment[]
): Equipment[] {
  return equipment.filter((eq) => eq.template_id === templateId);
}
