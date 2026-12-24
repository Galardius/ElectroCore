import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Phase 9 — Print & Documents (A4 Inspection Forms)', () => {
  it('marks main shell as no-print and exposes printable-modal-root + A4 institutional banner when InspectionModal is open', () => {
    const { container } = render(<App />);

    // Open a scheduled inspection from HomeView
    const startButtons = screen.getAllByRole('button', { name: 'התחל ביקורת' });
    fireEvent.click(startButtons[0]);

    const mainEl = container.querySelector('#main-content');
    expect(mainEl?.classList.contains('no-print')).toBe(true);

    const printableModal = container.querySelector('.printable-modal-root');
    expect(printableModal).not.toBeNull();
    expect(printableModal?.querySelector('.print-doc-banner')).not.toBeNull();
    expect(printableModal?.querySelector('.modal-body-scroll')).not.toBeNull();
    expect(printableModal?.querySelectorAll('.print-keep-together').length).toBeGreaterThan(1);
  });

  it('prints the full findings and issue note outside scrolling inputs', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'התחל ביקורת' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'ליקוי' })[0]);
    const note = 'שורה ארוכה '.repeat(50) + 'סיום';
    fireEvent.change(screen.getByLabelText(/^פירוט ליקוי/), { target: { value: note } });
    fireEvent.change(screen.getByLabelText('הערות טכנאי וממצאים'), { target: { value: 'א\nב' } });
    expect(Array.from(container.querySelectorAll('.print-only.print-note'), el => el.textContent))
      .toEqual([note, 'א\nב']);
  });

  it('adds A4 print action and printable-modal-root to archived inspection record modal', () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'ביקורות וארכיון' }));
    const openButtons = screen.getAllByRole('button', { name: 'פתח תיק' });
    fireEvent.click(openButtons[0]);

    const printableArchive = container.querySelector('.printable-modal-root');
    expect(printableArchive).not.toBeNull();
    expect(printableArchive?.querySelector('.print-doc-banner')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'הדפס תיק ביקורת A4' })).toBeInTheDocument();
  });
});
