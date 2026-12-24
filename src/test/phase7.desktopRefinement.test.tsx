import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Phase 7 — Desktop Visual Refinement', () => {
  it('renders all 8 desktop navigation tabs and structured header action groups', () => {
    const { container } = render(<App />);

    const desktopNav = container.querySelector('.nav-desktop');
    expect(desktopNav).not.toBeNull();
    const tabs = desktopNav?.querySelectorAll('.nav-tab') ?? [];
    expect(tabs.length).toBe(8);

    expect(container.querySelector('.brand-subtitle')).not.toBeNull();
    expect(container.querySelector('.header-actions')).not.toBeNull();
    // The divider belongs to the admin-only backup group.
    expect(container.querySelector('.header-divider')).toBeNull();
    fireEvent.change(screen.getByLabelText('החלף משתמש פעיל'), { target: { value: 'u-yossi' } });
    expect(container.querySelector('.header-divider')).not.toBeNull();
    expect(screen.getByLabelText('שחזר מגיבוי JSON')).toBeInTheDocument();
  });

  it('closes the profile on Escape and removes admin actions during inspection', () => {
    const { container } = render(<App />);
    const profile = container.querySelector('details.profile')!;
    const trigger = screen.getByLabelText('פרופיל וניהול');
    fireEvent.click(trigger);
    fireEvent.change(screen.getByLabelText('החלף משתמש פעיל'), { target: { value: 'u-yossi' } });
    expect(profile).toHaveAttribute('open');
    expect(screen.getByText('הורד עותק קודם')).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(profile).not.toHaveAttribute('open');
    expect(trigger).toHaveFocus();
    fireEvent.click(screen.getAllByRole('button', { name: 'התחל ביקורת' })[0]);
    expect(screen.getByRole('dialog', { name: /טופס ביקורת/ })).toBeInTheDocument();
    expect(screen.queryByText('הורד עותק קודם')).not.toBeInTheDocument();
    for (const label of ['ייצא גיבוי JSON', 'שחזר מגיבוי JSON', 'אפס נתוני דמו מקומיים']) {
      expect(screen.queryByLabelText(label)).not.toBeInTheDocument();
    }
  });

  it('uses a dedicated 5-column responsive KPI grid in EquipmentView', () => {
    const { container } = render(<App />);

    const equipmentTab = screen.getByRole('button', { name: 'ציוד ומערכות' });
    fireEvent.click(equipmentTab);

    const kpiGrid = container.querySelector('.grid-kpi-5');
    expect(kpiGrid).not.toBeNull();
    expect(kpiGrid?.querySelectorAll('.card').length).toBe(5);
  });
});
