import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { RadialGauge } from '../components/RadialGauge';

describe('Shared view controls', () => {
  it('exposes action cards as buttons and reports the selected range', () => {
    render(<App />);
    const range = within(screen.getByRole('group', { name: 'טווח משימות' }));
    const today = range.getByRole('button', { name: 'היום' });
    fireEvent.click(today);
    expect(today).toHaveAttribute('aria-pressed', 'true');
    expect(range.getByRole('button', { name: 'השבוע' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: /ביקורות חתומות בארכיון/ }));
    expect(screen.getByRole('button', { name: /ארכיון חתום/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('resets equipment search and selection together', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'ציוד ומערכות' }));
    const cards = within(container.querySelector<HTMLElement>('.grid-kpi-5')!).getAllByRole('button');
    expect(cards).toHaveLength(5);
    fireEvent.click(cards[1]);
    expect(cards[1]).toHaveAttribute('aria-pressed', 'true');
    const search = screen.getByLabelText('חיפוש ציוד');
    fireEvent.change(search, { target: { value: 'missing-test-xyz' } });
    fireEvent.click(screen.getByRole('button', { name: 'נקה סינון' }));
    expect(search).toHaveValue('');
    expect(cards[0]).toHaveAttribute('aria-pressed', 'true');
    expect(cards[1]).toHaveAttribute('aria-pressed', 'false');
  });

  it('gives identical gauges independent SVG gradients', () => {
    const { container } = render(<><RadialGauge percent={50} /><RadialGauge percent={50} /></>);
    const ids = Array.from(container.querySelectorAll('linearGradient'), (node) => node.id);
    expect(new Set(ids).size).toBe(2);
  });
});
