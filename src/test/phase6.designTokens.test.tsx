import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Phase 6 — Design System & Tokens', () => {
  it('starts in Matte Graphite by default and toggles to Cyber White cleanly', () => {
    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByTitle('עבור למצב בהיר'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    // Theme persists in dedicated UI prefs key without touching domain storage
    const prefsRaw = localStorage.getItem('mechanix_2_ui_prefs_v1');
    expect(prefsRaw).toBeTruthy();
    expect(JSON.parse(prefsRaw!).theme).toBe('light');
  });

  it('honors a previously saved light theme on initial load', () => {
    localStorage.setItem('mechanix_2_ui_prefs_v1', JSON.stringify({
      currentUserId: 'u-shimon',
      theme: 'light',
    }));

    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('renders core ceramic design system surface and action classes across the shell', () => {
    render(<App />);
    expect(document.querySelector('.app-header')).not.toBeNull();
    expect(document.querySelector('.card')).not.toBeNull();
    expect(document.querySelector('.recessed')).not.toBeNull();
    expect(document.querySelector('.btn-led')).not.toBeNull();
    expect(document.querySelector('.btn-tactile')).not.toBeNull();
    expect(document.querySelector('.pill')).not.toBeNull();
  });
});
