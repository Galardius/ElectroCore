import React, { useMemo, useState } from 'react';
import { Building2, Phone, Search } from 'lucide-react';
import { toTelHref } from '../domain/phoneUtils';
import { useMechanix } from '../store/MechanixContext';

export const DepartmentsView: React.FC = () => {
  const { departments, openEquipment, getEquipmentById } = useMechanix();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.head_name.toLowerCase().includes(q) ||
        d.head_nurse.toLowerCase().includes(q) ||
        d.ext.includes(q)
    );
  }, [departments, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.16rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={20} color="var(--led-start)" />
            אלפון מחלקות מהיר ({departments.length})
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            קישור ישיר למנהלי מחלקות ולאחיות אחראיות לעדכון מיידי במקרה השבתת מכונה או טיפול ממושך
          </div>
        </div>

        <div style={{ position: 'relative', width: 'min(320px, 100%)' }}>
          <Search size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-recessed"
            style={{ paddingRight: 36 }}
            placeholder="חפש מחלקה, אחות אחראית או שלוחה..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            לא נמצאו מחלקות התואמות לחיפוש &quot;{search}&quot;.
          </div>
          <button type="button" className="btn-tactile" onClick={() => setSearch('')}>
            נקה חיפוש
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((dept) => (
            <div key={dept.dept_id} className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>{dept.name}</h2>
                  {dept.building && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{dept.building}</div>
                  )}
                </div>
                <a
                  href={toTelHref(dept.phone)}
                  className="btn-led"
                  style={{ textDecoration: 'none', padding: '7px 12px', fontSize: '0.8rem' }}
                >
                  <Phone size={14} />
                  שלוחה <span className="mono">{dept.ext}</span>
                </a>
              </div>

              <div className="recessed" style={{ padding: '9px 12px', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>
                  <strong>מנהל/ת:</strong> {dept.head_name}
                </div>
                <div>
                  <strong>אחות אחראית:</strong> {dept.head_nurse}
                </div>
                <div>
                  <strong>טלפון ישיר:</strong> <span className="mono">{dept.phone}</span>
                </div>
              </div>

              {dept.beds_summary && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{dept.beds_summary}</div>
              )}

              {dept.eq_ids.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
                  {dept.eq_ids.map((id) => (
                    <button
                      key={id}
                      className="pill"
                      style={{ cursor: 'pointer', color: 'var(--led-start)', fontWeight: 600, fontSize: '0.74rem' }}
                      onClick={() => openEquipment(id)}
                    >
                      {getEquipmentById(id)?.name || id}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
