import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import App from '../App';

it('focuses the quick lookup input and returns to its trigger on Escape', () => {
  render(<App />);
  const trigger = screen.getByRole('button', { name: 'איתור מהיר לפי QR או ברקוד' });
  trigger.focus();
  fireEvent.click(trigger);
  expect(screen.getByRole('dialog').querySelector('input')).toHaveFocus();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(trigger).toHaveFocus();
});

it('keeps a changed inspection open until discard is confirmed', () => {
  render(<App />);
  const trigger = screen.getAllByRole('button', { name: 'התחל ביקורת' })[0];
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog');
  const answer = within(dialog).getAllByRole('button', { name: 'ליקוי' })[0];
  fireEvent.click(answer);
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  try {
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(answer).toHaveAttribute('aria-pressed', 'true');
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(dialog).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  } finally {
    confirm.mockRestore();
  }
});
