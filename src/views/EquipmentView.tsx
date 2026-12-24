import React, { useMemo, useState } from 'react';
import { BedDouble, ChefHat, ClipboardCheck, Cpu, MapPin, QrCode, Sparkles, Zap } from 'lucide-react';
import { ActionCard, EmptyState, SearchField } from '../components/ViewControls';
import { RadialGauge } from '../components/RadialGauge';
import { useMechanix } from '../store/MechanixContext';
import './equipment.css';
import type { Equipment, EquipmentStatus } from '../types/domain';

const categoryIcons = new Map([
  ['עיקור וחיטוי', Sparkles],
  ['תשתיות ואנרגיה', Zap],
  ['מטבח והסעדה', ChefHat],
  ['מחלקות ואשפוז', BedDouble],
]);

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

  const hasFilters = Boolean(search || selectedCategory !== 'all' || selectedStatus !== 'all');
  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedStatus('all');
  };

  const inspect = (eq: Equipment) => {
    const matches = schedules.filter((task) => task.eq_id === eq.eq_id);
    if (matches.length === 1) {
      const [task] = matches;
      startInspection({
        sched_id: task.sched_id,
        eq_id: eq.eq_id,
        template_id: task.template_id,
        title: task.title,
        inspection_kind: 'scheduled',
      });
    } else if (!matches.length && eq.template_id) {
      startInspection({
        eq_id: eq.eq_id,
        template_id: eq.template_id,
        title: 'ביקורת יזומה — ' + eq.name,
        inspection_kind: 'ad_hoc',
      });
    } else {
      openEquipment(eq.eq_id);
    }
  };

  return (
    <div className="view-stack equipment-view">
      <div className="eq-heading">
        <h1>ציוד ומערכות</h1>
        <button type="button" className="btn-led" onClick={() => setQrOpen(true)}>
          <QrCode size={18} aria-hidden="true" />
          סריקת QR
        </button>
      </div>

      <div className="grid-kpi-5" role="group" aria-label="סינון לפי קטגוריה">
        <ActionCard pressed={selectedCategory === 'all'} onClick={() => setSelectedCategory('all')}>
          <span className="eq-summary">
            <strong>כלל הציוד והמערכות</strong>
            <span>{activeCount} מתוך {equipment.length} פעילים</span>
          </span>
          <RadialGauge percent={pct} size={52} />
        </ActionCard>
        {categories.map(([cat, stats]) => {
          const Icon = categoryIcons.get(cat) ?? Cpu;
          return (
            <ActionCard
              key={cat}
              pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? 'all' : cat)}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="eq-summary">
                <strong>{cat}</strong>
                <span className={stats.issues ? 'eq-issues' : undefined}>
                  {stats.issues ? stats.issues + ' בטיפול או בתקלה' : 'הכול תקין'}
                </span>
              </span>
              <span className="mono eq-count">{stats.total}</span>
            </ActionCard>
          );
        })}
      </div>

      <div className="card eq-register">
        <div className="eq-tools">
          <SearchField label="חיפוש ציוד" placeholder="שם, מזהה, מספר סידורי או מיקום"
            value={search} onChange={setSearch} />
          <div className="eq-filters" role="group" aria-label="סינון לפי מצב ציוד">
            {(['all', 'active', 'maintenance', 'down'] as const).map((st) => (
              <button type="button" key={st} className="pill"
                aria-pressed={selectedStatus === st} onClick={() => setSelectedStatus(st)}>
                {st !== 'all' && <span className={'dot ' + STATUS_LABEL[st].dot} />}
                {st === 'all' ? 'הכל' : STATUS_LABEL[st].label}
              </button>
            ))}
          </div>
          <div className="eq-results">
            <span role="status">{filtered.length} מתוך {equipment.length} פריטים</span>
            {hasFilters && filtered.length > 0 && (
              <button className="entity-link" type="button" onClick={clearFilters}>נקה סינון</button>
            )}
          </div>
        </div>
        <div className="data-table-wrap">
          <table className="data-table" aria-label="רשימת ציוד ומערכות">
            <thead>
              <tr>
                <th scope="col">מזהה</th>
                <th scope="col">שם מכשיר / מערכת</th>
                <th scope="col">קטגוריה</th>
                <th scope="col">מיקום / מחלקה</th>
                <th scope="col">מס׳ סידורי</th>
                <th scope="col">סטטוס</th>
                <th scope="col">פעולות</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState inTable onReset={clearFilters}>
                      לא נמצאו פריטי ציוד התואמים לסינון הנוכחי.
                    </EmptyState>
                  </td>
                </tr>
              ) : filtered.map((eq) => {
                const dept = getDepartmentById(eq.dept_id);
                return (
                  <tr key={eq.eq_id} className="eq-row">
                    <td className="eq-id">
                      <button type="button" className="entity-link mono" onClick={() => openEquipment(eq.eq_id)}>
                        {eq.eq_id}
                      </button>
                    </td>
                    <td className="eq-name">
                      <button type="button" className="entity-link" onClick={() => openEquipment(eq.eq_id)}>
                        <bdi>{eq.name}</bdi>
                      </button>
                    </td>
                    <td className="eq-category">{eq.category}</td>
                    <td className="eq-place">
                      <MapPin size={14} aria-hidden="true" />
                      {dept?.name || eq.location}
                    </td>
                    <td className="eq-serial">
                      <span>מס׳ סידורי </span><bdi className="mono">{eq.serial || '—'}</bdi>
                    </td>
                    <td className="eq-status">
                      <span className="pill" data-status={eq.status}>
                        <span className={'dot ' + STATUS_LABEL[eq.status].dot} />
                        {STATUS_LABEL[eq.status].label}
                      </span>
                    </td>
                    <td className="eq-actions">
                      <div>
                        <button type="button" className="entity-link" aria-label={'כרטיס ' + eq.eq_id}
                          onClick={() => openEquipment(eq.eq_id)}>כרטיס</button>
                        <button type="button" className="btn-tactile" aria-label={'ביקורת ' + eq.eq_id}
                          onClick={() => inspect(eq)}>
                          <ClipboardCheck size={16} aria-hidden="true" />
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
