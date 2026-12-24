import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Copy, FileCheck, Phone, Plus, Search, ShieldCheck } from 'lucide-react';
import { canAddVendorDoc, canVerifyVendorDoc } from '../domain/permissions';
import { isDialablePhone, toTelHref } from '../domain/phoneUtils';
import { getVendorDocExpiryState, isVendorDocVerified } from '../domain/vendorCompliance';
import { useMechanix } from '../store/MechanixContext';

export const VendorsView: React.FC = () => {
  const {
    vendors,
    todayIso,
    vendorAlertDays,
    currentUser,
    openEquipment,
    addVendorComplianceDoc,
    verifyVendorComplianceDoc,
  } = useMechanix();

  const defaultNextYear = Number(todayIso.slice(0, 4)) + 1;

  const [search, setSearch] = useState('');
  const [addingFor, setAddingFor] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [newYear, setNewYear] = useState(String(defaultNextYear));

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);
  const [newTitle, setNewTitle] = useState(`אישור ספק מורשה שנתי ${defaultNextYear}`);
  const [newExpiry, setNewExpiry] = useState(`${defaultNextYear}-12-31`);
  const [formError, setFormError] = useState('');

  const canAdd = canAddVendorDoc(currentUser.role);
  const canVerify = canVerifyVendorDoc(currentUser.role);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<string, typeof vendors>();
    for (const v of vendors) {
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.role.toLowerCase().includes(q) &&
        !v.domain.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = map.get(v.domain) || [];
      list.push(v);
      map.set(v.domain, list);
    }
    return Array.from(map.entries());
  }, [vendors, search]);

  const handleSaveDoc = (vendorId: string) => {
    setFormError('');
    const parsedYear = Number(newYear);
    const res = addVendorComplianceDoc(vendorId, {
      year: parsedYear,
      title: newTitle.trim(),
      expiry_date: newExpiry,
      file_label: `auth_${vendorId}_${newYear}.pdf`,
    });
    if (!res.ok) {
      setFormError(res.error || 'שגיאה בשמירת האישור.');
      return;
    }
    setAddingFor(null);
  };

  const copyPhone = async (vendorId: string, phone: string) => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(phone);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = phone;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedId(vendorId);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.16rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} color="var(--led-start)" />
            תיקי ספקים, אנשי שירות ורגולציה ({vendors.length})
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            ניהול אישורי ספק מורשה לפי שנים, התראת פקיעה מוקדמת ({vendorAlertDays} ימים) ואימות מבוקר
          </div>
        </div>

        <div style={{ position: 'relative', width: 'min(320px, 100%)' }}>
          <Search size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-recessed"
            style={{ paddingRight: 36 }}
            placeholder="חפש ספק, מהנדס בודק או תחום..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* 2-Column Cyber White LED Domain Cards */}
      {grouped.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            לא נמצאו ספקים התואמים לחיפוש &quot;{search}&quot;.
          </div>
          <button type="button" className="btn-tactile" onClick={() => setSearch('')}>
            נקה חיפוש
          </button>
        </div>
      ) : (
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {grouped.map(([domain, list]) => (
          <section key={domain} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>{domain}</h2>
              <span className="pill mono">{list.length}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {list.map((v) => {
                const latestDoc = v.docs[0];
                const latestState = latestDoc
                  ? getVendorDocExpiryState(latestDoc, todayIso, vendorAlertDays)
                  : null;
                const dialable = isDialablePhone(v.phone);
                return (
                  <div key={v.vendor_id} className="recessed" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{v.name}</div>
                        <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginTop: 2 }}>{v.role}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {dialable ? (
                          <>
                            <a
                              href={toTelHref(v.phone)}
                              className="btn-tactile"
                              style={{ textDecoration: 'none', padding: '5px 10px', fontSize: '0.78rem' }}
                            >
                              <Phone size={13} color="var(--led-start)" />
                              <span className="mono">{v.phone}</span>
                            </a>
                            <button
                              type="button"
                              className="btn-tactile"
                              style={{ padding: '5px 8px', fontSize: '0.74rem' }}
                              onClick={() => void copyPhone(v.vendor_id, v.phone)}
                              title="העתק מספר"
                              aria-label={`העתק מספר טלפון של ${v.name}`}
                            >
                              <Copy size={13} />
                              {copiedId === v.vendor_id ? 'הועתק' : ''}
                            </button>
                          </>
                        ) : (
                          <span className="pill" style={{ fontSize: '0.76rem' }}>
                            {v.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Linked equipment chips */}
                    {v.eq_ids.length > 0 && (
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        {v.eq_ids.map((id) => (
                          <button
                            key={id}
                            className="pill mono"
                            style={{ cursor: 'pointer', color: 'var(--led-text)', fontSize: '0.72rem' }}
                            onClick={() => openEquipment(id)}
                          >
                            {id}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Annual Compliance Certificates */}
                    <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <FileCheck
                            size={13}
                            color={
                              latestState === 'expired'
                                ? 'var(--status-err)'
                                : latestState === 'expiring_soon'
                                  ? 'var(--status-warn)'
                                  : 'var(--status-ok)'
                            }
                          />
                          אישורי ספק מורשה ({v.docs.length})
                          {latestState === 'expired' && (
                            <span style={{ color: 'var(--status-err-text)', fontWeight: 700 }}>· פג תוקף!</span>
                          )}
                          {latestState === 'expiring_soon' && (
                            <span style={{ color: 'var(--status-warn-text)', fontWeight: 700 }}>
                              · פוקע תוך {vendorAlertDays} יום!
                            </span>
                          )}
                        </span>
                        {canAdd && (
                          <button
                            className="entity-link"
                            style={{ fontSize: '0.74rem' }}
                            onClick={() => {
                              setFormError('');
                              setAddingFor(addingFor === v.vendor_id ? null : v.vendor_id);
                            }}
                          >
                            <Plus size={12} /> הוסף אישור שנתי
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        {v.docs.map((d) => {
                          const expState = getVendorDocExpiryState(d, todayIso, vendorAlertDays);
                          const verified = isVendorDocVerified(d);
                          return (
                            <span key={d.doc_id} className="pill" style={{ fontSize: '0.72rem' }}>
                              <span
                                className={`dot ${
                                  expState === 'expired'
                                    ? 'dot-err'
                                    : expState === 'expiring_soon' || !verified
                                      ? 'dot-warn'
                                      : 'dot-ok'
                                }`}
                              />
                              <span className="mono">{d.year}</span> · עד <span className="mono">{d.expiry_date}</span>
                              {!verified && (
                                <span style={{ color: 'var(--status-warn-text)', fontWeight: 700, marginRight: 4 }}>
                                  (ממתין לאימות)
                                </span>
                              )}
                              {!verified && canVerify && (
                                <button
                                  type="button"
                                  className="entity-link"
                                  style={{ fontSize: '0.7rem', marginRight: 4 }}
                                  onClick={() => verifyVendorComplianceDoc(v.vendor_id, d.doc_id)}
                                >
                                  <CheckCircle2 size={11} /> אמת
                                </button>
                              )}
                            </span>
                          );
                        })}
                      </div>

                      {addingFor === v.vendor_id && (
                        <div className="card-sm" style={{ padding: 10, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            <input
                              className="input-recessed mono"
                              style={{ width: 72, padding: '5px 8px', fontSize: '0.78rem' }}
                              value={newYear}
                              onChange={(e) => setNewYear(e.target.value)}
                              placeholder="שנה"
                            />
                            <input
                              className="input-recessed"
                              style={{ flex: 1, minWidth: 140, padding: '5px 8px', fontSize: '0.78rem' }}
                              value={newTitle}
                              onChange={(e) => setNewTitle(e.target.value)}
                              placeholder="שם האישור"
                            />
                            <input
                              type="date"
                              className="input-recessed mono"
                              style={{ width: 135, padding: '5px 8px', fontSize: '0.78rem' }}
                              value={newExpiry}
                              onChange={(e) => setNewExpiry(e.target.value)}
                            />
                            <button className="btn-led" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => handleSaveDoc(v.vendor_id)}>
                              שמור
                            </button>
                          </div>
                          {formError && (
                            <div style={{ fontSize: '0.76rem', color: 'var(--status-err-text)', fontWeight: 600 }}>
                              {formError}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      )}
    </div>
  );
};
