import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { isDialablePhone } from '../domain/phoneUtils';

describe('Phase 4 — Functional Bug Fixes', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '#view/home');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('phoneUtils distinguishes dialable numbers from coordination text (NEW-10)', () => {
    expect(isDialablePhone('050-6261234')).toBe(true);
    expect(isDialablePhone('4507')).toBe(true);
    expect(isDialablePhone('תיאום דרך מנהל תחום')).toBe(false);
    expect(isDialablePhone('')).toBe(false);
  });

  it('FaultsView displays spare parts when present and shows Empty State on unmatched search (Decision 9)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ספר תקלות/i }));

    // Parts section renders for faults that include spare parts
    expect(screen.getAllByText(/חלקי חילוף רלוונטיים:/i).length).toBeGreaterThan(0);

    const searchInput = screen.getByPlaceholderText(/חפש קוד תקלה/i);
    fireEvent.change(searchInput, { target: { value: 'ZZZ-NO-MATCH-999' } });
    expect(screen.getByText(/לא נמצאו תקלות התואמות לחיפוש/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'נקה חיפוש' }));
    expect(screen.getAllByText(/חלקי חילוף רלוונטיים:/i).length).toBeGreaterThan(0);
  });

  it('QrScannerModal shows disambiguation list on ambiguous partial query and closes on Escape (P1-01)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ציוד ומערכות/i }));
    fireEvent.click(screen.getByRole('button', { name: /סריקת QR/i }));

    const input = screen.getByPlaceholderText(/לדוגמה: AC-11/i);
    fireEvent.change(input, { target: { value: 'Miele' } });
    fireEvent.click(screen.getByRole('button', { name: 'אתר' }));

    // Should NOT auto-open drawer; must display explicit selection list
    expect(screen.getByText(/בחר את המכשיר המדויק/i)).toBeInTheDocument();

    // Pressing Escape closes the QR modal
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/איתור מהיר בשטח/i)).not.toBeInTheDocument();
  });

  it('InspectionModal guards dirty form on close and allows clean close when untouched (P1-04)', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);

    // Open an inspection from HomeView
    const startButtons = screen.getAllByRole('button', { name: /התחל ביקורת/i });
    fireEvent.click(startButtons[0]);

    // Untouched: closing should NOT prompt confirm
    fireEvent.click(screen.getByRole('button', { name: 'ביטול' }));
    expect(confirmSpy).not.toHaveBeenCalled();

    // Re-open, mark an item to make it dirty, try closing
    fireEvent.click(screen.getAllByRole('button', { name: /התחל ביקורת/i })[0]);
    const okButtons = screen.getAllByRole('button', { name: 'תקין' });
    fireEvent.click(okButtons[0]);

    fireEvent.click(screen.getByRole('button', { name: 'ביטול' }));
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    // Since confirm returned false, modal stays open
    expect(screen.getByText(/חתימה דיגיטלית לאישור ותיוק בארכיון/i)).toBeInTheDocument();
  });

  it('EquipmentCardDrawer resets active tab to specs when switching equipment (NEW-17)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ציוד ומערכות/i }));

    // Open AC-11 and switch to faults tab
    fireEvent.click(screen.getByRole('button', { name: 'AC-11' }));
    fireEvent.click(screen.getByRole('button', { name: /תקלות \(/i }));
    expect(screen.queryByText(/מפרט טיפולים תקופתיים/i)).not.toBeInTheDocument();

    // Close and open CMP-01 -> should reset to specs tab
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'CMP-01' }));
    expect(screen.getByText(/מפרט טיפולים תקופתיים/i)).toBeInTheDocument();
  });

  it('VendorsView does not wrap non-numeric coordination text in tel: links and copies dialable numbers (NEW-10, P1-06)', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ספקים ורגולציה/i }));

    // Non-numeric text must not be a tel: link
    const coordTexts = screen.getAllByText('תיאום דרך מנהל תחום');
    expect(coordTexts.length).toBeGreaterThan(0);
    for (const el of coordTexts) {
      expect(el.closest('a')).toBeNull();
    }

    // Clicking first copy button calls clipboard.writeText
    const copyButtons = screen.getAllByTitle('העתק מספר');
    fireEvent.click(copyButtons[0]);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
  });

  it('EquipmentView displays all 4 categories including מחלקות ואשפוז (NEW-12)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ציוד ומערכות/i }));
    expect(screen.getAllByText('מחלקות ואשפוז').length).toBeGreaterThan(0);
  });

  it('ScheduleView has a "היום" button and InspectionsView sorts archive newest-first (NEW-11, NEW-13)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /לוח טיפולים/i }));
    // Both ScheduleView toolbar and mobile bottom nav contain 'היום'
    expect(screen.getAllByRole('button', { name: 'היום' }).length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole('button', { name: /ביקורות וארכיון/i }));
    const dateCells = Array.from(document.querySelectorAll('tbody tr td:nth-child(2)')).map(
      (td) => td.textContent?.trim() || ''
    );
    expect(dateCells.length).toBeGreaterThan(1);
    const sortedCopy = [...dateCells].sort((a, b) => b.localeCompare(a));
    expect(dateCells).toEqual(sortedCopy);
  });

  it('Supports Hash Deep Linking directly to an equipment card (#eq/AC-11) (NEW-18)', () => {
    window.history.replaceState(null, '', '#eq/AC-11');
    render(<App />);
    expect(screen.getByText(/מפרט טיפולים תקופתיים/i)).toBeInTheDocument();
  });

  it('ErrorBoundary catches render errors and shows Hebrew recovery UI', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Bomb: React.FC = () => {
      throw new Error('Synthetic test crash');
    };

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );

    expect(screen.getByText(/אירעה שגיאה בלתי צפויה במערכת/i)).toBeInTheDocument();
    expect(screen.getByText(/Synthetic test crash/i)).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
