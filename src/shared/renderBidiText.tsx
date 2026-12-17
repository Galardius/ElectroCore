import type { ReactNode } from 'react';

const LTR_TOKEN_RE =
  /(\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:BAR|°C|MM|mm|kW|kVA|Hz|PSI|RPM|L\/min|[VA]\b)|\*\d{3,5}|[A-Za-z0-9#][A-Za-z0-9#./:-]*|°C)/g;

/**
 * Wraps mixed LTR codes, units, numbers, and model identifiers inside RTL Hebrew
 * copy with BiDi isolation and tabular numerals.
 */
export function renderBidiText(text: string): ReactNode {
  const parts = text.split(LTR_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={idx} className="ltr-val tabular" dir="ltr">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
