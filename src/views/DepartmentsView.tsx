import React, { useMemo, useState } from 'react';
import { Building2, Phone } from 'lucide-react';
import { EmptyState, SearchField, ViewHeader } from '../components/ViewControls';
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
    <div className="view-stack">
      <ViewHeader icon={Building2}
        title={<>אלפון מחלקות מהיר ({departments.length})</>}
        description="קישור ישיר למנהלי מחלקות ולאחיות אחראיות לעדכון מיידי במקרה השבתת מכונה או טיפול ממושך"
      >
        <SearchField label="חיפוש מחלקות" placeholder="חפש מחלקה, אחות אחראית או שלוחה..."
          value={search} onChange={setSearch} />
      </ViewHeader>
      {filtered.length === 0 ? (
        <EmptyState onReset={() => setSearch('')}>
          לא נמצאו מחלקות התואמות לחיפוש &quot;{search}&quot;.
        </EmptyState>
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
                      style={{ cursor: 'pointer', color: 'var(--led-text)', fontWeight: 600, fontSize: '0.74rem' }}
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
