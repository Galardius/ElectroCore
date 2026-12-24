import React, { useMemo, useState } from 'react';
import { AlertTriangle, Package, Phone, Search, Wrench } from 'lucide-react';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.16rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wrench size={20} color="var(--led-start)" />
            ספר תקלות ופתרונות מהיר ({faults.length})
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            אבחון שטח לקריאות שבר ממוקד 106 — מקושר ישירות לכרטיסי הציוד, לחלקי חילוף ולספקי השירות
          </div>
        </div>

        <div style={{ position: 'relative', width: 'min(340px, 100%)' }}>
          <Search size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-recessed"
            style={{ paddingRight: 36 }}
            placeholder="חפש קוד תקלה (F2082), מכונה, חלק חילוף או תסמין..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            לא נמצאו תקלות התואמות לחיפוש &quot;{search}&quot;.
          </div>
          <button type="button" className="btn-tactile" onClick={() => setSearch('')}>
            נקה חיפוש
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((f) => {
            const vendor = f.escalation_vendor_id ? getVendorById(f.escalation_vendor_id) : undefined;
            const dialable = vendor ? isDialablePhone(vendor.phone) : false;
            return (
              <div key={f.fault_id} className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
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
                  <div className="recessed" style={{ padding: '9px 12px', fontSize: '0.84rem' }}>
                    <strong>תסמין:</strong> {f.symptom}
                  </div>
                )}

                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>שלבי אבחון ופתרון:</div>
                  <ol style={{ paddingRight: 18, fontSize: '0.83rem', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
                    {f.steps.map((st, i) => (
                      <li key={i}>{st}</li>
                    ))}
                  </ol>
                </div>

                {/* Spare parts display (Decision 9) */}
                {f.parts && f.parts.length > 0 && (
                  <div className="recessed" style={{ padding: '8px 11px', display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                    {f.eq_ids.slice(0, 3).map((id) => (
                      <button key={id} className="pill" style={{ cursor: 'pointer', color: 'var(--led-start)', fontWeight: 600 }} onClick={() => openEquipment(id)}>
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
