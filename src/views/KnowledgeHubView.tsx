import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Pause, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { useMechanix } from '../store/MechanixContext';

const AUTOCLAVE_PHASES = [
  { name: 'פרי-ואקום (Pre-Vacuum)', temp: 68, pressure: -0.75, steamValve: false, vacPump: true, exhaust: false },
  { name: 'הזנת קיטור וחימום', temp: 118, pressure: 1.45, steamValve: true, vacPump: false, exhaust: false },
  { name: 'החזקת עיקור (134°C)', temp: 134, pressure: 2.12, steamValve: true, vacPump: false, exhaust: false },
  { name: 'פליטה דרך מעבה', temp: 102, pressure: 0.35, steamValve: false, vacPump: false, exhaust: true },
  { name: 'ייבוש בוואקום עמוק', temp: 84, pressure: -0.6, steamValve: false, vacPump: true, exhaust: true },
];

export const KnowledgeHubView: React.FC = () => {
  const { systemModels, openEquipment, getEquipmentById } = useMechanix();
  const [selectedModelId, setSelectedModelId] = useState(systemModels[0]?.model_id || 'mod-autoclave');

  // Interactive Autoclave Simulator state
  const [running, setRunning] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(2);

  // Interactive Compressor Simulator state
  const [pressureDropFault, setPressureDropFault] = useState(false);

  // Interactive Hot Water Loop state
  const [activePump, setActivePump] = useState<'A' | 'B'>('A');

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setPhaseIdx((p) => (p + 1) % AUTOCLAVE_PHASES.length);
    }, 2800);
    return () => clearInterval(t);
  }, [running]);

  const model = systemModels.find((m) => m.model_id === selectedModelId) || systemModels[0];
  const phase = AUTOCLAVE_PHASES[phaseIdx];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header + Model Tabs */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.16rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} color="var(--led-start)" />
            מרכז ידע והדרכה אינטראקטיבי
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            מודלים מונפשים של מערכות המחלקה להכשרת טכנאים ושימור ידע — מקושרים ישירות לכרטיסי הציוד
          </div>
        </div>

        <div className="recessed" style={{ padding: 4, display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
          {systemModels.map((m) => (
            <button
              key={m.model_id}
              onClick={() => setSelectedModelId(m.model_id)}
              style={{
                border: 'none',
                borderRadius: 9,
                padding: '7px 12px',
                fontSize: '0.8rem',
                fontWeight: selectedModelId === m.model_id ? 700 : 500,
                cursor: 'pointer',
                background: selectedModelId === m.model_id ? 'linear-gradient(135deg, var(--led-cta-start), var(--led-cta-end))' : 'transparent',
                color: selectedModelId === m.model_id ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {m.simulator_kind === 'autoclave' ? 'אוטוקלב קיטור' : m.simulator_kind === 'compressor' ? 'אוויר דחוס רפואי' : 'משאבות מים חמים'}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Simulator Canvas + Training Guide */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{model.title}</h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{model.subtitle}</div>
          </div>

          {model.simulator_kind === 'autoclave' && (
            <>
              <div className="recessed" style={{ padding: 16 }}>
                <svg viewBox="0 0 560 220" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  {/* Steam Generator */}
                  <rect x="20" y="55" width="110" height="110" rx="14" fill="var(--surface)" stroke="var(--led-start)" strokeWidth="2.5" />
                  <text x="75" y="98" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">מחולל קיטור</text>
                  <text x="75" y="118" textAnchor="middle" fill="var(--text-muted)" fontSize="11">SG-11</text>
                  <circle cx="75" cy="142" r="7" fill={phase.steamValve ? '#00C83C' : '#94A3B8'} />

                  {/* Pipe: Generator -> Chamber */}
                  <line x1="130" y1="110" x2="215" y2="110" stroke={phase.steamValve ? '#1CC8FF' : '#94A3B8'} strokeWidth="6" strokeDasharray={phase.steamValve ? '8 5' : undefined} />

                  {/* Autoclave Chamber */}
                  <rect
                    x="215"
                    y="35"
                    width="170"
                    height="145"
                    rx="18"
                    fill={phase.temp >= 130 ? 'rgba(255, 109, 0, 0.14)' : phase.pressure < 0 ? 'rgba(0, 127, 255, 0.12)' : 'var(--surface)'}
                    stroke={phase.temp >= 130 ? '#FF6D00' : 'var(--led-start)'}
                    strokeWidth="3"
                  />
                  <text x="300" y="68" textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="700">תא עיקור AC-11</text>
                  <text x="300" y="103" textAnchor="middle" fill="var(--led-start)" fontSize="22" fontWeight="800" fontFamily="monospace" direction="ltr" unicodeBidi="bidi-override">
                    {phase.temp}°C
                  </text>
                  <text x="300" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="15" fontWeight="700" fontFamily="monospace" direction="ltr" unicodeBidi="bidi-override">
                    {phase.pressure > 0 ? `+${phase.pressure}` : phase.pressure} BAR
                  </text>
                  <text x="300" y="158" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
                    {phase.name}
                  </text>

                  {/* Pipe: Chamber -> Vacuum / Exhaust */}
                  <line x1="385" y1="80" x2="445" y2="80" stroke={phase.vacPump ? '#007FFF' : '#94A3B8'} strokeWidth="5" strokeDasharray={phase.vacPump ? '6 4' : undefined} />
                  <line x1="385" y1="145" x2="445" y2="145" stroke={phase.exhaust ? '#FF6D00' : '#94A3B8'} strokeWidth="5" strokeDasharray={phase.exhaust ? '6 4' : undefined} />

                  {/* Vacuum Pump */}
                  <rect x="445" y="48" width="98" height="60" rx="12" fill="var(--surface)" stroke={phase.vacPump ? '#007FFF' : 'var(--border)'} strokeWidth="2" />
                  <text x="494" y="76" textAnchor="middle" fill="var(--text)" fontSize="11.5" fontWeight="700">משאבת ואקום</text>
                  <text x="494" y="95" textAnchor="middle" fill={phase.vacPump ? '#00C83C' : 'var(--text-muted)'} fontSize="10.5">
                    {phase.vacPump ? 'פעילה' : 'המתנה'}
                  </text>

                  {/* Condenser / Exhaust */}
                  <rect x="445" y="120" width="98" height="60" rx="12" fill="var(--surface)" stroke={phase.exhaust ? '#FF6D00' : 'var(--border)'} strokeWidth="2" />
                  <text x="494" y="148" textAnchor="middle" fill="var(--text)" fontSize="11.5" fontWeight="700">מעבה פליטה</text>
                  <text x="494" y="167" textAnchor="middle" fill={phase.exhaust ? '#FF6D00' : 'var(--text-muted)'} fontSize="10.5">
                    {phase.exhaust ? 'פליטה פתוחה' : 'סגור'}
                  </text>
                </svg>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn-led" onClick={() => setRunning((r) => !r)}>
                  {running ? <Pause size={15} /> : <Play size={15} />}
                  {running ? 'השהה מחזור' : 'הפעל הדמיה'}
                </button>
                <button className="btn-tactile" onClick={() => setPhaseIdx(0)}>
                  <RotateCcw size={14} /> איפוס
                </button>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginRight: 'auto' }}>
                  {AUTOCLAVE_PHASES.map((p, idx) => (
                    <button
                      key={p.name}
                      className="pill"
                      style={{
                        cursor: 'pointer',
                        borderColor: phaseIdx === idx ? 'var(--led-start)' : undefined,
                        fontWeight: phaseIdx === idx ? 700 : 400,
                      }}
                      onClick={() => {
                        setRunning(false);
                        setPhaseIdx(idx);
                      }}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {model.simulator_kind === 'compressor' && (
            <>
              <div className="recessed" style={{ padding: 16 }}>
                <svg viewBox="0 0 560 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  {/* Compressor 1 */}
                  <rect x="20" y="25" width="125" height="68" rx="12" fill="var(--surface)" stroke={pressureDropFault ? '#EF4444' : '#00C83C'} strokeWidth="2.5" />
                  <text x="82" y="55" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">מדחס ראשי CMP-01</text>
                  <text x="82" y="75" textAnchor="middle" fill={pressureDropFault ? '#EF4444' : '#00C83C'} fontSize="11">
                    {pressureDropFault ? 'תקלת נפילת לחץ!' : 'פעיל · 7.9 BAR'}
                  </text>

                  {/* Compressor 2 Backup */}
                  <rect x="20" y="115" width="125" height="68" rx="12" fill="var(--surface)" stroke={pressureDropFault ? '#007FFF' : 'var(--border)'} strokeWidth="2.5" />
                  <text x="82" y="145" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">מדחס גיבוי CMP-02</text>
                  <text x="82" y="165" textAnchor="middle" fill={pressureDropFault ? '#007FFF' : 'var(--text-muted)'} fontSize="11">
                    {pressureDropFault ? 'נכנס לפעולה אוטומטית!' : 'בהמתנה (Standby)'}
                  </text>

                  <line x1="145" y1="59" x2="225" y2="105" stroke={pressureDropFault ? '#EF4444' : '#1CC8FF'} strokeWidth="5" />
                  <line x1="145" y1="149" x2="225" y2="105" stroke={pressureDropFault ? '#007FFF' : '#94A3B8'} strokeWidth="5" />

                  {/* Dryer */}
                  <rect x="225" y="65" width="120" height="80" rx="14" fill="var(--surface)" stroke="var(--led-start)" strokeWidth="2.5" />
                  <text x="285" y="98" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">מייבש קירור</text>
                  <text x="285" y="122" textAnchor="middle" fill="var(--led-start)" fontSize="13" fontFamily="monospace" fontWeight="700" direction="ltr" unicodeBidi="bidi-override">
                    Dew +3.0°C
                  </text>

                  <line x1="345" y1="105" x2="415" y2="105" stroke="#1CC8FF" strokeWidth="6" />

                  {/* Receiver Tank */}
                  <rect x="415" y="45" width="125" height="120" rx="22" fill="var(--surface)" stroke="var(--led-start)" strokeWidth="2.5" />
                  <text x="477" y="88" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">מיכל אגירה</text>
                  <text x="477" y="116" textAnchor="middle" fill="var(--led-start)" fontSize="18" fontFamily="monospace" fontWeight="800" direction="ltr" unicodeBidi="bidi-override">
                    {pressureDropFault ? '7.2 BAR' : '7.9 BAR'}
                  </text>
                  <text x="477" y="140" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">
                    אספקה רציפה לביה״ח
                  </text>
                </svg>
              </div>

              <button
                className={pressureDropFault ? 'btn-led' : 'btn-danger'}
                onClick={() => setPressureDropFault((v) => !v)}
                style={{ alignSelf: 'flex-start' }}
              >
                <AlertTriangle size={15} />
                {pressureDropFault ? 'אפס תקלה והחזר לראשי' : 'הזרק תקלת נפילת לחץ במדחס 1'}
              </button>
            </>
          )}

          {model.simulator_kind === 'hotwater' && (
            <>
              <div className="recessed" style={{ padding: 16 }}>
                <svg viewBox="0 0 560 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <rect x="20" y="55" width="130" height="100" rx="14" fill="rgba(255, 109, 0, 0.12)" stroke="#FF6D00" strokeWidth="2.5" />
                  <text x="85" y="96" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">מחליף חום</text>
                  <text x="85" y="120" textAnchor="middle" fill="#FF6D00" fontSize="16" fontFamily="monospace" fontWeight="800" direction="ltr" unicodeBidi="bidi-override">60.5°C</text>

                  <line x1="150" y1="80" x2="235" y2="62" stroke={activePump === 'A' ? '#FF6D00' : '#94A3B8'} strokeWidth="5" />
                  <line x1="150" y1="130" x2="235" y2="148" stroke={activePump === 'B' ? '#FF6D00' : '#94A3B8'} strokeWidth="5" />

                  <rect x="235" y="30" width="125" height="64" rx="12" fill="var(--surface)" stroke={activePump === 'A' ? '#00C83C' : 'var(--border)'} strokeWidth="2.5" />
                  <text x="297" y="58" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">משאבה A (מרתף B)</text>
                  <text x="297" y="77" textAnchor="middle" fill={activePump === 'A' ? '#00C83C' : 'var(--text-muted)'} fontSize="11">
                    {activePump === 'A' ? 'מובילה (Duty)' : 'גיבוי (Standby)'}
                  </text>

                  <rect x="235" y="116" width="125" height="64" rx="12" fill="var(--surface)" stroke={activePump === 'B' ? '#00C83C' : 'var(--border)'} strokeWidth="2.5" />
                  <text x="297" y="144" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">משאבה B (מרתף B)</text>
                  <text x="297" y="163" textAnchor="middle" fill={activePump === 'B' ? '#00C83C' : 'var(--text-muted)'} fontSize="11">
                    {activePump === 'B' ? 'מובילה (Duty)' : 'גיבוי (Standby)'}
                  </text>

                  <line x1="360" y1="62" x2="430" y2="105" stroke={activePump === 'A' ? '#FF6D00' : '#94A3B8'} strokeWidth="5" />
                  <line x1="360" y1="148" x2="430" y2="105" stroke={activePump === 'B' ? '#FF6D00' : '#94A3B8'} strokeWidth="5" />

                  <rect x="430" y="55" width="110" height="100" rx="14" fill="var(--surface)" stroke="var(--led-start)" strokeWidth="2.5" />
                  <text x="485" y="92" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">קו חזרה</text>
                  <text x="485" y="117" textAnchor="middle" fill="#00C83C" fontSize="16" fontFamily="monospace" fontWeight="800" direction="ltr" unicodeBidi="bidi-override">54.2°C</text>
                  <text x="485" y="138" textAnchor="middle" fill="var(--text-muted)" fontSize="10">תקין (מעל 52°C)</text>
                </svg>
              </div>
              <button
                className="btn-led"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setActivePump((p) => (p === 'A' ? 'B' : 'A'))}
              >
                החלף משאבה מובילה (Duty ↔ Standby)
              </button>
            </>
          )}

          {/* Cross-linked equipment cards */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ציוד מקושר למודל:</span>
            {model.eq_ids.map((id) => (
              <button key={id} className="pill" style={{ cursor: 'pointer', color: 'var(--led-text)', fontWeight: 600 }} onClick={() => openEquipment(id)}>
                {getEquipmentById(id)?.name || id}
              </button>
            ))}
          </div>
        </section>

        {/* Technical Training & Safety Column */}
        <section className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>עקרון פעולה ותהליך הדרכה</h3>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{model.description}</p>
          </div>

          <div className="recessed" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8 }}>שלבי עבודה ובקרה</div>
            <ol style={{ paddingRight: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.84rem', lineHeight: 1.55 }}>
              {model.training_steps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
          </div>

          <div className="card-sm" style={{ padding: 14, borderRight: '4px solid var(--status-warn)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--status-warn-text)' }}>
              <ShieldAlert size={16} />
              דגשי בטיחות חובה
            </div>
            <ul style={{ paddingRight: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.83rem', lineHeight: 1.5 }}>
              {model.safety_notes.map((n, idx) => (
                <li key={idx}>{n}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
