import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('MECHANIX 2.0 Baseline UI & Workflows', () => {
  it('renders the application shell and switches cleanly across all 8 desktop views', () => {
    render(<App />);
    expect(screen.getByText('MECHANIX')).toBeInTheDocument();
    expect(screen.getByText('משימות וטיפולים מתוכננים')).toBeInTheDocument();

    const nav = screen.getAllByRole('navigation')[0];
    const views: [string, string][] = [
      ['לוח טיפולים', 'לוח טיפולים משולב'],
      ['ציוד ומערכות', 'כלל הציוד והמערכות'],
      ['ביקורות וארכיון', 'טפסי ביקורת וארכיון חתום'],
      ['ספר תקלות', 'ספר תקלות ופתרונות מהיר (27)'],
      ['ספקים ורגולציה', 'תיקי ספקים, אנשי שירות ורגולציה (25)'],
      ['אלפון מחלקות', 'אלפון מחלקות מהיר (18)'],
      ['מרכז ידע', 'מרכז ידע והדרכה אינטראקטיבי'],
      ['מרכז שליטה', 'משימות וטיפולים מתוכננים'],
    ];

    for (const [tabLabel, expectedHeading] of views) {
      fireEvent.click(within(nav).getByRole('button', { name: tabLabel }));
      expect(screen.getByText(expectedHeading)).toBeInTheDocument();
    }
  });

  it('toggles between light and dark themes and updates data-theme on documentElement', () => {
    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    fireEvent.click(screen.getByTitle('עבור למצב כהה'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByTitle('עבור למצב בהיר'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('switches active user and reflects role change in dashboard', () => {
    render(<App />);
    expect(screen.getByText('מצב מנהל תחום (שיבוץ פעיל)')).toBeInTheDocument();

    const userSelect = screen.getByTitle('החלף משתמש פעיל (מנהל מערכת / מנהל תחום / טכנאי)');
    fireEvent.change(userSelect, { target: { value: 'u-yossi' } });
    expect(screen.getByText('מצב מנהל מערכת (שיבוץ פעיל)')).toBeInTheDocument();
  });

  it('opens notification bell drawer, equipment card drawer, and QR scanner modal', () => {
    render(<App />);

    // Notification Bell Drawer
    fireEvent.click(screen.getByTitle('פעמון התראות וסגירת מעגל'));
    expect(screen.getByText('מרכז התראות וסגירת מעגל')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('סגור'));
    expect(screen.queryByText('מרכז התראות וסגירת מעגל')).not.toBeInTheDocument();

    // QR Scanner Modal via EquipmentView
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ציוד ומערכות' }));
    fireEvent.click(screen.getByRole('button', { name: /סריקת QR/i }));
    expect(screen.getByText('איתור מהיר בשטח (QR / ברקוד / מזהה)')).toBeInTheDocument();

    // Exact lookup opens EquipmentCardDrawer
    const input = screen.getByPlaceholderText(/לדוגמה: AC-11/i);
    fireEvent.change(input, { target: { value: 'AC-11' } });
    fireEvent.click(screen.getByRole('button', { name: /אתר/i }));
    expect(screen.getByText('מפרט טיפולים תקופתיים')).toBeInTheDocument();
  });

  it('blocks partial or unsigned inspections and archives a valid all-ok signed inspection', () => {
    render(<App />);

    // Open the first available inspection from HomeView
    const startButtons = screen.getAllByRole('button', { name: /התחל ביקורת/i });
    fireEvent.click(startButtons[0]);
    expect(screen.getByText('חתום ותייק בארכיון')).toBeInTheDocument();

    // 1. Attempt submit while items are pending -> blocked
    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));
    expect(screen.getByText(/חובה לסמן במפורש כל סעיף בביקורת/i)).toBeInTheDocument();

    // 2. Mark all items as 'תקין' but do not sign -> blocked
    const okButtons = screen.getAllByRole('button', { name: 'תקין' });
    for (const btn of okButtons) {
      fireEvent.click(btn);
    }
    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));
    expect(screen.getByText(/חובה לחתום דיגיטלית לפני סגירת הטופס/i)).toBeInTheDocument();

    // 3. Draw signature on canvas and submit -> closes modal and increments archive count (4 -> 5)
    const canvas = document.querySelector('canvas');
    expect(canvas).not.toBeNull();
    fireEvent.pointerDown(canvas!, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(canvas!, { clientX: 80, clientY: 40, pointerId: 1 });
    fireEvent.pointerUp(canvas!, { pointerId: 1 });

    fireEvent.click(screen.getByRole('button', { name: /חתום ותייק בארכיון/i }));
    expect(screen.queryByText('חתום ותייק בארכיון')).not.toBeInTheDocument();

    // Verify archive now shows 5 records (4 seed + 1 new)
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ביקורות וארכיון' }));
    expect(screen.getByText('ארכיון חתום (5)')).toBeInTheDocument();
  });

  it('recovers gracefully without crashing when localStorage contains corrupted JSON', () => {
    localStorage.setItem('mechanix_2_ssot_v1', '{invalid-json');
    render(<App />);
    expect(screen.getByText('MECHANIX')).toBeInTheDocument();
    expect(screen.getByText('24/25')).toBeInTheDocument();
  });

  it('adds a vendor compliance doc and persists it in the vendor card', () => {
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'ספקים ורגולציה' }));

    const addButtons = screen.getAllByRole('button', { name: /הוסף אישור שנתי/i });
    fireEvent.click(addButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: 'שמור' }));

    expect(screen.getByText(/2027-12-31/)).toBeInTheDocument();
  });

  it('prevents rescheduling an overdue locked task via ScheduleView drawer', () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'לוח טיפולים' }));

    // Open an overdue task from December 2026 calendar grid (sch-01 US-80-1 due 2026-12-19)
    const overdueBtn = screen.getByTitle(/אולטרסוניק/i);
    fireEvent.click(overdueBtn);
    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement | null;
    expect(dateInput).not.toBeNull();
    expect(dateInput?.disabled).toBe(true);
    alertSpy.mockRestore();
  });
});
