import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Cpu, QrCode } from 'lucide-react';
import { ActionCard, EmptyState, SearchField } from '../components/ViewControls';
import { RadialGauge } from '../components/RadialGauge';
import { useMechanix } from '../store/MechanixContext';
import type { EquipmentStatus } from '../types/domain';

const STATUS_LABEL: Record<EquipmentStatus, { label: string; dot: string }> = {
  active: { label: 'פעיל ותקין', dot: 'dot-ok' },
  maintenance: { label: 'בטיפול', dot: 'dot-warn' },
  down: { label: 'מושבת / תקלה', dot: 'dot-err' },
};

export const EquipmentView: React.FC = () => {
  const { equipment, schedules, openEquipment, startInspection, setQrOpen, getDepartmentById } = useMechanix();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | EquipmentStatus>('all');

  const categories = useMemo(() => {
    const map = new Map<string, { total: number; issues: number }>();
    for (const eq of equipment) {
      const cur = map.get(eq.category) || { total: 0, issues: 0 };
      cur.total++;
      if (eq.status !== 'active') cur.issues++;
      map.set(eq.category, cur);
    }
    return Array.from(map.entries());
  }, [equipment]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment.filter((e) => {
      if (selectedCategory !== 'all' && e.category !== selectedCategory) return false;
      if (selectedStatus !== 'all' && e.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.eq_id.toLowerCase().includes(q) ||
        (e.serial && e.serial.toLowerCase().includes(q)) ||
        e.location.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q)
      );
    });
  }, [equipment, search, selectedCategory, selectedStatus]);

  const activeCount = equipment.filter((e) => e.status === 'active').length;
  const pct = Math.round((activeCount / Math.max(1, equipment.length)) * 100);

  return (
    <div className="view-stack">
      {/* Top Category Telemetry Cards (1 Total + 4 Categories) */}
      <div className="grid-kpi-5">
        <ActionCard pressed={selectedCategory === 'all'} onClick={() => setSelectedCategory('all')}>
          <span className="metric-row">
            <span>
              <span>כלל הציוד והמערכות</span>
              <span className="mono metric-value">{equipment.length}</span>
              <span className="metric-detail">ישויות מקושרות (SSOT)</span>
            </span>
            <RadialGauge percent={pct} size={58} />
          </span>
        </ActionCard>
        {categories.map(([cat, stats]) => (
          <ActionCard
            key={cat}
            pressed={selectedCategory === cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? 'all' : cat)}
          >
            <span className="metric-row">
              <strong>{cat}</strong>
              <span className="pill mono">{stats.total} יח׳</span>
            </span>
            <span className="pill">
              <span className={stats.issues > 0 ? 'dot dot-warn' : 'dot dot-ok'} />
              {stats.issues > 0 ? stats.issues + ' בטיפול/תקלה' : 'הכל תקין'}
            </span>
          </ActionCard>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="card filter-bar">
        <SearchField label="חיפוש ציוד" placeholder="חיפוש לפי שם מכשיר, מזהה (AC-11), מספר סידורי או מיקום..."
          value={search} onChange={setSearch} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['all', 'active', 'maintenance', 'down'] as const).map((st) => (
            <button
              key={st}
              className="pill"
              aria-pressed={selectedStatus === st}
              onClick={() => setSelectedStatus(st)}
            >
              {st !== 'all' && <span className={`dot ${STATUS_LABEL[st].dot}`} />}
              {st === 'all' ? 'כל הסטטוסים' : STATUS_LABEL[st].label}
            </button>
          ))}
          <button className="btn-tactile" onClick={() => setQrOpen(true)}>
            <QrCode size={15} color="var(--led-start)" />
            סריקת QR
          </button>
        </div>
      </div>

      {/* Equipment Table */}
      <div className="card" style={{ padding: 14 }}>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>מזהה</th>
                <th>שם מכשיר / מערכת</th>
                <th>קטגוריה</th>
                <th>מיקום / מחלקה</th>
                <th>מס׳ סידורי</th>
                <th>סטטוס</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState inTable onReset={() => {
                      setSearch('');
                      setSelectedCategory('all');
                      setSelectedStatus('all');
                    }}>
                      לא נמצאו פריטי ציוד התואמים לסינון הנוכחי.
                    </EmptyState>
                  </td>
                </tr>
              ) : filtered.map((eq) => {
                const dept = getDepartmentById(eq.dept_id);
                return (
                  <tr key={eq.eq_id}>
                    <td>
                      <button className="entity-link mono" onClick={() => openEquipment(eq.eq_id)}>
                        {eq.eq_id}
                      </button>
                    </td>
                    <td>
                      <button className="entity-link" style={{ color: 'var(--text)', fontWeight: 600 }} onClick={() => openEquipment(eq.eq_id)}>
                        <Cpu size={14} color="var(--led-start)" />
                        {eq.name}
                      </button>
                    </td>
                    <td>{eq.category}</td>
                    <td>{dept?.name || eq.location}</td>
                    <td className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {eq.serial || '—'}
                    </td>
                    <td>
                      <span className="pill">
                        <span className={`dot ${STATUS_LABEL[eq.status].dot}`} />
                        {STATUS_LABEL[eq.status].label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn-tactile"
                          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                          onClick={() => openEquipment(eq.eq_id)}
                        >
                          כרטיס
                        </button>
                        <button
                          className="btn-led"
                          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                          onClick={() => {
                            const eqScheds = schedules.filter((s) => s.eq_id === eq.eq_id);
                            if (eqScheds.length === 1) {
                              const only = eqScheds[0];
                              startInspection({
                                sched_id: only.sched_id,
                                eq_id: eq.eq_id,
                                template_id: only.template_id,
                                title: only.title,
                                inspection_kind: 'scheduled',
                              });
                            } else if (eqScheds.length > 1) {
                              openEquipment(eq.eq_id);
                            } else if (eq.template_id) {
                              startInspection({
                                eq_id: eq.eq_id,
                                template_id: eq.template_id,
                                title: `ביקורת יזומה — ${eq.name}`,
                                inspection_kind: 'ad_hoc',
                              });
                            } else {
                              openEquipment(eq.eq_id);
                            }
                          }}
                        >
                          <ClipboardCheck size={13} />
                          ביקורת
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
