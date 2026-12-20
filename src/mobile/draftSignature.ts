import type { MobileFormTemplate } from './mobileDataBuilder';

export interface SignatureDraft {
  checked: Record<number, boolean>;
  notes: string;
  sig: string;
  signedContext?: string;
}

// Compare the submitted fields, excluding timestamps and other UI state.
function context(form: MobileFormTemplate, draft: SignatureDraft, technician: string) {
  return JSON.stringify([
    technician, form.id, form.formCode, form.title, form.location, form.freq,
    form.params, form.items, form.items.map((_, i) => !!draft.checked[i]), draft.notes,
  ]);
}

export function clearSignature(draft: SignatureDraft) {
  draft.sig = '';
  delete draft.signedContext;
}

export function signDraft(form: MobileFormTemplate, draft: SignatureDraft, technician: string, image: string) {
  if (!image) return clearSignature(draft);
  draft.sig = image;
  draft.signedContext = context(form, draft, technician);
}

export function currentSignature(form: MobileFormTemplate, draft: SignatureDraft, technician: string) {
  return draft.sig && draft.signedContext === context(form, draft, technician) ? draft.sig : '';
}

export function clearDraftSignatures(drafts: Record<string, SignatureDraft>) {
  let changed = false;
  for (const draft of Object.values(drafts)) {
    if (!draft?.sig) continue;
    clearSignature(draft);
    changed = true;
  }
  return changed;
}
