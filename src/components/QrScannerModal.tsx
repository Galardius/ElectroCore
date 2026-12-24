import React, { useEffect, useState } from 'react';
import { QrCode, ScanLine, Search, X } from 'lucide-react';
import { useMechanix } from '../store/MechanixContext';
import type { Equipment } from '../types/domain';

export const QrScannerModal: React.FC = () => {
  const { qrOpen, setQrOpen, equipment, openEquipment } = useMechanix();
  const [query, setQuery] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [candidates, setCandidates] = useState<Equipment[]>([]);

  useEffect(() => {
    if (!qrOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQrOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qrOpen, setQrOpen]);

  if (!qrOpen) return null;

  const selectEquipment = (eq: Equipment) => {
    setNotFound(false);
    setCandidates([]);
    setQrOpen(false);
    setQuery('');
    openEquipment(eq.eq_id);
  };

  /**
   * Tiered deterministic lookup (P1-01):
   * 1. Exact eq_id
   * 2. Exact qr_code
   * 3. Exact serial
   * 4. Partial match — opens directly ONLY if unique; otherwise displays explicit selection list.
   */
  const handleLookup = (rawVal: string) => {
    const q = rawVal.trim().toLowerCase();
    if (!q) return;

    const exactId = equipment.find((e) => e.eq_id.toLowerCase() === q);
    if (exactId) {
      selectEquipment(exactId);
      return;
    }

    const exactQr = equipment.find((e) => e.qr_code.toLowerCase() === q);
    if (exactQr) {
      selectEquipment(exactQr);
      return;
    }

    const exactSerial = equipment.find((e) => e.serial && e.serial.toLowerCase() === q);
    if (exactSerial) {
      selectEquipment(exactSerial);
      return;
    }

    const partialMatches = equipment.filter(
      (e) =>
        e.eq_id.toLowerCase().includes(q) ||
        e.qr_code.toLowerCase().includes(q) ||
        (e.serial && e.serial.toLowerCase().includes(q)) ||
        e.name.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );

    if (partialMatches.length === 1) {
      selectEquipment(partialMatches[0]);
      return;
    }

    if (partialMatches.length > 1) {
      setNotFound(false);
      setCandidates(partialMatches);
      return;
    }

    setCandidates([]);
    setNotFound(true);
  };

  const quickTags = ['AC-11', 'US-80-1', 'ML-02', 'CMP-01', 'KIT-RAT-01'];

  return (
    <div className="overlay-center" onClick={() => setQrOpen(false)}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="איתור מהיר בשטח (QR / ברקוד / מזהה)"
        tabIndex={-1}
        style={{ width: 'min(480px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '15px 18px',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <QrCode size={19} color="var(--led-start)" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>איתור מהיר בשטח (QR / ברקוד / מזהה)</h2>
          </div>
          <button className="btn-tactile" onClick={() => setQrOpen(false)} aria-label="סגור">
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Manual / HID Scanner Info Viewport */}
          <div
            className="recessed"
            style={{
              minHeight: 132,
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              position: 'relative',
              border: '2px dashed var(--led-start)',
            }}
          >
            <ScanLine size={36} color="var(--led-start)" />
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              מצב איתור ידני / סורק ברקוד HID (הקלד מזהה ציוד, תג QR או מספר סידורי)
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              סריקת מצלמה חיה אינה מופעלת בגרסה זו — התאמה חלקית תציג רשימת בחירה מפורשת
            </div>
          </div>

          {/* Manual / Barcode Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(query);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              className="input-recessed"
              placeholder="לדוגמה: AC-11 או 17120550 או Miele..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setNotFound(false);
                setCandidates([]);
              }}
              autoFocus
            />
            <button type="submit" className="btn-led">
              <Search size={16} />
              אתר
            </button>
          </form>

          {notFound && (
            <div style={{ fontSize: '0.82rem', color: 'var(--status-err-text)', fontWeight: 600 }}>
              לא נמצא פריט ציוד תואם. נסה מזהה כמו AC-11 או מספר סידורי 17120550.
            </div>
          )}

          {/* Disambiguation List when >1 partial matches exist */}
          {candidates.length > 1 && (
            <div className="card-sm" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                נמצאו {candidates.length} פריטי ציוד תואמים — בחר את המכשיר המדויק:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {candidates.map((eq) => (
                  <button
                    key={eq.eq_id}
                    type="button"
                    className="recessed"
                    onClick={() => selectEquipment(eq)}
                    style={{
                      padding: '8px 10px',
                      textAlign: 'right',
                      cursor: 'pointer',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text)' }}>{eq.name}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {eq.location} {eq.serial ? `· סידורי ${eq.serial}` : ''}
                      </div>
                    </div>
                    <span className="pill mono" style={{ color: 'var(--led-text)', fontWeight: 700 }}>
                      {eq.eq_id}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Field Demo Scan Chips */}
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              הדמיית סריקת תג מכונה בשטח (לחיצה אחת):
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {quickTags.map((id) => {
                const eq = equipment.find((e) => e.eq_id === id);
                if (!eq) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="btn-tactile"
                    onClick={() => handleLookup(id)}
                    style={{ fontSize: '0.78rem', padding: '6px 10px' }}
                  >
                    <QrCode size={13} color="var(--led-start)" />
                    <span className="mono">{eq.eq_id}</span> · {eq.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
