import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Phase 5 — Architecture Cleanup & Admin Review List', () => {
  it('ScheduleView surfaces only the intentionally unscheduled dental autoclaves after admin approval', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /לוח טיפולים/i }));

    const toggleBtn = screen.getByRole('button', {
      name: /רשימת השלמות תזמון לאישור מנהל מערכת \(2 פריטי ציוד\)/i,
    });
    expect(toggleBtn).toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'AC-DN-01' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'AC-DN-02' })).toBeInTheDocument();
  });

  it('DepartmentsView renders Empty State on unmatched search and clears filter cleanly', () => {
    render(<App />);
    const nav = screen.getAllByRole('navigation')[0];
    fireEvent.click(within(nav).getByRole('button', { name: 'אלפון מחלקות' }));

    const input = screen.getByPlaceholderText(/חפש מחלקה/i);
    fireEvent.change(input, { target: { value: 'ZZZ-NO-DEPT' } });
    expect(screen.getByText(/לא נמצאו מחלקות התואמות לחיפוש/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'נקה חיפוש' }));
    expect(screen.queryByText(/לא נמצאו מחלקות התואמות לחיפוש/i)).not.toBeInTheDocument();
  });
});
