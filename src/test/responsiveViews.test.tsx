import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Responsive registers and navigation', () => {
  it('keeps one selected calendar day and resets it on month navigation and Today', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'לוח טיפולים' }));
    const days = () => Array.from(container.querySelectorAll<HTMLButtonElement>('.month-day'));
    const selected = () => days().filter((day) => day.getAttribute('aria-pressed') === 'true');
    const today = selected()[0];
    expect(today).toHaveAttribute('aria-current', 'date');
    const other = days().find((day) => day !== today)!;
    fireEvent.click(other);
    expect(selected()).toEqual([other]);
    const date = other.getAttribute('aria-label')!.split(' ')[0];
    expect(container.querySelector('.day-agenda h2')).toHaveTextContent(date);
    fireEvent.click(screen.getByRole('button', { name: 'חודש הבא' }));
    expect(selected()).toHaveLength(1);
    expect(container.querySelector('.day-agenda h2')).not.toHaveTextContent(date);
    fireEvent.click(within(container.querySelector<HTMLElement>('.schedule-heading')!).getByText('היום'));
    expect(selected()[0]).toHaveAttribute('aria-current', 'date');
  });

  it('distinguishes archive results from signature status in each responsive row', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'ביקורות וארכיון' }));
    const rows = container.querySelectorAll('.records-panel tbody tr');
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.querySelector('[data-label="תוצאת ביקורת"]')).toHaveTextContent(/תקין|בוצעה עם ליקויים/);
      expect(row.querySelector('[data-label="סטטוס חתימה"]')).toHaveTextContent('חתום ומתויק');
    }
  });
});
