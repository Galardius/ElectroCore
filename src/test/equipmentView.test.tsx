import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import App from '../App';

it('combines equipment filters and resets a non-empty result without opening a record', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'ציוד ומערכות' }));
  const categories = within(screen.getByRole('group', { name: 'סינון לפי קטגוריה' }));
  fireEvent.click(categories.getByRole('button', { name: /עיקור וחיטוי/ }));
  const statuses = within(screen.getByRole('group', { name: 'סינון לפי מצב ציוד' }));
  fireEvent.click(statuses.getByRole('button', { name: 'בטיפול' }));
  const search = screen.getByLabelText('חיפוש ציוד');
  fireEvent.change(search, { target: { value: 'ac-13' } });
  expect(screen.getByRole('status')).toHaveTextContent(/^1 מתוך /);
  expect(screen.getByRole('button', { name: 'כרטיס AC-13' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'נקה סינון' }));
  expect(search).toHaveValue('');
  expect(statuses.getByRole('button', { name: 'הכל', pressed: true })).toBeInTheDocument();
  expect(categories.getByRole('button', { name: /כלל הציוד/, pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'AC-11' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
