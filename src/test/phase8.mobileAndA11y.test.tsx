import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Phase 8 — Mobile Navigation, Responsive & Accessibility', () => {
  it('exposes all 8 application views on mobile via the bottom nav and "עוד" sheet', () => {
    render(<App />);

    const mobileNav = screen.getByRole('navigation', { name: 'ניווט מובייל' });
    expect(within(mobileNav).getByRole('button', { name: 'היום' })).toBeInTheDocument();
    expect(within(mobileNav).getByRole('button', { name: 'יומן' })).toBeInTheDocument();
    expect(within(mobileNav).getByRole('button', { name: 'ציוד' })).toBeInTheDocument();
    expect(within(mobileNav).getByRole('button', { name: 'תקלות' })).toBeInTheDocument();

    const moreBtn = within(mobileNav).getByRole('button', { name: 'עוד' });
    fireEvent.click(moreBtn);

    const moreDialog = screen.getByRole('dialog', { name: 'מסכים נוספים והגדרות מובייל' });
    expect(moreDialog).toHaveAttribute('aria-modal', 'true');
    expect(within(moreDialog).getByRole('button', { name: 'ביקורות וארכיון' })).toBeInTheDocument();
    expect(within(moreDialog).getByRole('button', { name: 'ספקים ורגולציה' })).toBeInTheDocument();
    expect(within(moreDialog).getByRole('button', { name: 'אלפון מחלקות' })).toBeInTheDocument();
    expect(within(moreDialog).getByRole('button', { name: 'מרכז ידע' })).toBeInTheDocument();

    fireEvent.click(within(moreDialog).getByRole('button', { name: 'מרכז ידע' }));
    expect(screen.queryByRole('dialog', { name: 'מסכים נוספים והגדרות מובייל' })).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#view/knowledge');
  });

  it('closes the mobile "עוד" menu on Escape and applies dialog ARIA roles on global drawers/modals', () => {
    render(<App />);

    // Mobile "עוד" menu Escape close
    const mobileNav = screen.getByRole('navigation', { name: 'ניווט מובייל' });
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'עוד' }));
    expect(screen.getByRole('dialog', { name: 'מסכים נוספים והגדרות מובייל' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'מסכים נוספים והגדרות מובייל' })).not.toBeInTheDocument();

    // NotificationBellDrawer dialog semantics
    fireEvent.click(screen.getByRole('button', { name: /פעמון התראות/ }));
    const bellDialog = screen.getByRole('dialog', { name: 'מרכז התראות וסגירת מעגל' });
    expect(bellDialog).toHaveAttribute('aria-modal', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });

    // QrScannerModal dialog semantics
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'איתור מהיר לפי QR או ברקוד' }));
    const qrDialog = screen.getByRole('dialog', { name: /איתור מהיר בשטח/ });
    expect(qrDialog).toHaveAttribute('aria-modal', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });
  });

  it('moves keyboard focus into opened dialogs and labels icon-only buttons (Station 2 QA fixes)', () => {
    render(<App />);

    // NotificationBellDrawer receives focus on open
    fireEvent.click(screen.getByRole('button', { name: /פעמון התראות/ }));
    const bellDialog = screen.getByRole('dialog', { name: 'מרכז התראות וסגירת מעגל' });
    expect(bellDialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });

    // Mobile "עוד" sheet receives focus on open
    const mobileNav = screen.getByRole('navigation', { name: 'ניווט מובייל' });
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'עוד' }));
    const moreDialog = screen.getByRole('dialog', { name: 'מסכים נוספים והגדרות מובייל' });
    expect(moreDialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });

    // InspectionModal receives focus and print button has aria-label
    const startButtons = screen.getAllByRole('button', { name: 'התחל ביקורת' });
    fireEvent.click(startButtons[0]);
    const inspDialog = screen.getByRole('dialog', { name: /טופס ביקורת/ });
    expect(inspDialog.contains(document.activeElement)).toBe(true);
    expect(within(inspDialog).getByRole('button', { name: 'הדפס טופס A4' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });

    // VendorsView copy-phone buttons have aria-label
    fireEvent.click(screen.getByRole('button', { name: 'ספקים ורגולציה' }));
    const copyButtons = screen.getAllByRole('button', { name: /העתק מספר טלפון של/ });
    expect(copyButtons.length).toBeGreaterThan(0);
  });
});
