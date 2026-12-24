import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Cpu, QrCode, Search } from 'lucide-react';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Category Telemetry Cards (1 Total + 4 Categories) */}
      <div className="grid-kpi-5">
        <div
          className="card"
          style={{
            padding: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            borderColor: selectedCategory === 'all' ? 'var(--led-start)' : undefined,
          }}
          onClick={() => setSelectedCategory('all')}
        >
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>כלל הציוד והמערכות</div>
            <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 4 }}>
              {equipment.length}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>ישויות מקושרות (SSOT)</div>
          </div>
          <RadialGauge percent={pct} size={58} />
        </div>

        {categories.map(([cat, stats]) => (
          <div
            key={cat}
            className="card"
            style={{
              padding: 15,
              cursor: 'pointer',
              borderColor: selectedCategory === cat ? 'var(--led-start)' : undefined,
            }}
            onClick={() => setSelectedCategory(selectedCategory === cat ? 'all' : cat)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{cat}</span>
              <span className="pill mono">{stats.total} יח׳</span>
            </div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pill">
                <span className={`dot ${stats.issues > 0 ? 'dot-warn' : 'dot-ok'}`} />
                {stats.issues > 0 ? `${stats.issues} בטיפול/תקלה` : 'הכל תקין'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-recessed"
            style={{ paddingRight: 36 }}
            placeholder="חיפוש לפי שם מכשיר, מזהה (AC-11), מספר סידורי או מיקום..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['all', 'active', 'maintenance', 'down'] as const).map((st) => (
            <button
              key={st}
              className="pill"
              style={{
                cursor: 'pointer',
                borderColor: selectedStatus === st ? 'var(--led-start)' : undefined,
                fontWeight: selectedStatus === st ? 700 : 500,
              }}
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
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    <div style={{ marginBottom: 8 }}>לא נמצאו פריטי ציוד התואמים לסינון הנוכחי.</div>
                    <button
                      type="button"
                      className="btn-tactile"
                      onClick={() => {
                        setSearch('');
                        setSelectedCategory('all');
                        setSelectedStatus('all');
                      }}
                    >
                      נקה סינון
                    </button>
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
