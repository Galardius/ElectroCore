import React, { useMemo, useState } from 'react';
import { AlertTriangle, Package, Phone, Wrench } from 'lucide-react';
import { EmptyState, SearchField, ViewHeader } from '../components/ViewControls';
import { isDialablePhone, toTelHref } from '../domain/phoneUtils';
import { useMechanix } from '../store/MechanixContext';

export const FaultsView: React.FC = () => {
  const { faults, openEquipment, getEquipmentById, getVendorById } = useMechanix();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return faults;
    return faults.filter(
      (f) =>
        f.code.toLowerCase().includes(q) ||
        f.symptom.toLowerCase().includes(q) ||
        f.model_type.toLowerCase().includes(q) ||
        f.dept.toLowerCase().includes(q) ||
        (f.parts && f.parts.some((p) => p.toLowerCase().includes(q)))
    );
  }, [faults, search]);

  return (
    <div className="view-stack">
      <ViewHeader icon={Wrench}
        title={<>ספר תקלות ופתרונות מהיר ({faults.length})</>}
        description="חיפוש לפי מכונה, קוד תקלה, תסמין או חלק חילוף"
      >
        <SearchField label="חיפוש תקלות" placeholder="חפש קוד תקלה (F2082), מכונה, חלק חילוף או תסמין..."
          value={search} onChange={setSearch} />
      </ViewHeader>
      {filtered.length === 0 ? (
        <EmptyState onReset={() => setSearch('')}>
          לא נמצאו תקלות התואמות לחיפוש &quot;{search}&quot;.
        </EmptyState>
      ) : (
        <div className="grid-2">
          {filtered.map((f) => {
            const vendor = f.escalation_vendor_id ? getVendorById(f.escalation_vendor_id) : undefined;
            const dialable = vendor ? isDialablePhone(vendor.phone) : false;
            return (
              <div key={f.fault_id} className="card fault-entry">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <AlertTriangle size={16} color="var(--status-warn)" />
                      <span className="mono" style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        {f.code}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {f.model_type} · {f.dept}
                    </div>
                  </div>
                </div>

                {f.symptom && (
                  <div className="fault-symptom">
                    <strong>תסמין:</strong> {f.symptom}
                  </div>
                )}

                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>שלבי אבחון ופתרון:</div>
                  <ol className="step-list">
                    {f.steps.map((st, i) => (
                      <li key={i}>{st}</li>
                    ))}
                  </ol>
                </div>

                {/* Spare parts display (Decision 9) */}
                {f.parts && f.parts.length > 0 && (
                  <div className="fault-parts">
                    <div style={{ fontSize: '0.77rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Package size={13} color="var(--led-start)" />
                      חלקי חילוף רלוונטיים:
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {f.parts.map((part, idx) => (
                        <span key={idx} className="pill" style={{ fontSize: '0.75rem' }}>
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {f.eq_ids.map((id) => (
                      <button key={id} className="pill linked-item" onClick={() => openEquipment(id)}>
                        {getEquipmentById(id)?.eq_id || id}
                      </button>
                    ))}
                  </div>
                  {vendor &&
                    (dialable ? (
                      <a href={toTelHref(vendor.phone)} className="btn-tactile" style={{ textDecoration: 'none', padding: '5px 10px', fontSize: '0.78rem' }}>
                        <Phone size={13} color="var(--led-start)" />
                        הסלמה: {vendor.name.split(' ')[0]}
                      </a>
                    ) : (
                      <span className="pill" style={{ fontSize: '0.75rem' }}>
                        הסלמה: {vendor.name.split(' ')[0]} ({vendor.phone})
                      </span>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
