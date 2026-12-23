import { useMemo, useState } from 'react';
import {
  Activity,
  AirVent,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpFromLine,
  ArrowUpToLine,
  AudioWaveform,
  BedDouble,
  Blend,
  CheckCircle2,
  ChefHat,
  ChevronLeft,
  ClipboardCheck,
  CookingPot,
  Disc3,
  Droplets,
  Elevator,
  Gauge,
  Grid3x3,
  Heater,
  Hospital,
  Layers,
  Microwave,
  Salad,
  Search,
  Settings2,
  ShieldCheck,
  ShowerHead,
  Slice,
  Stamp,
  ThermometerSun,
  WashingMachine,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { EquipmentSnapshot } from '../types/viewsBridge';

const EQUIPMENT_ICON_MAP: Record<string, LucideIcon> = {
  'air-vent': AirVent,
  'arrow-right-left': ArrowRightLeft,
  'arrow-up-from-line': ArrowUpFromLine,
  'arrow-up-to-line': ArrowUpToLine,
  'audio-waveform': AudioWaveform,
  'bed-double': BedDouble,
  blend: Blend,
  'chef-hat': ChefHat,
  'cooking-pot': CookingPot,
  'disc-3': Disc3,
  droplets: Droplets,
  elevator: Elevator,
  gauge: Gauge,
  'grid-3x3': Grid3x3,
  heater: Heater,
  hospital: Hospital,
  microwave: Microwave,
  salad: Salad,
  'settings-2': Settings2,
  'shield-check': ShieldCheck,
  'shower-head': ShowerHead,
  slice: Slice,
  stamp: Stamp,
  'thermometer-sun': ThermometerSun,
  'washing-machine': WashingMachine,
};

function EquipmentIcon({ name, size }: { name: string; size: string }) {
  const Icon = EQUIPMENT_ICON_MAP[name] ?? Grid3x3;
  return <Icon size={size} strokeWidth="var(--icon-stroke)" aria-hidden="true" />;
}

export interface EquipmentViewProps {
  snapshot: EquipmentSnapshot;
  onBack: () => void;
  onSearchChange: (q: string) => void;
  onOpenTopCat: (catId: string) => void;
  onOpenGroup: (groupId: string, catId?: string) => void;
  onOpenLocation: (index: number) => void;
}

export function EquipmentView({
  snapshot,
  onBack,
  onSearchChange,
  onOpenTopCat,
  onOpenGroup,
  onOpenLocation,
}: EquipmentViewProps) {
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('all');

  const telemetry = snapshot.telemetry ?? {
    total: 0,
    operational: 0,
    operationalPct: 100,
    faults: 0,
    pendingInspections: 0,
    faultGuideCount: 0,
  };

  const allTableRows = useMemo(() => snapshot.tableRows ?? [], [snapshot.tableRows]);

  const uniqueLocations = useMemo(() => {
    const set = new Set<string>();
    allTableRows.forEach((r) => {
      if (r.location) set.add(r.location);
    });
    return [...set].slice(0, 8);
  }, [allTableRows]);

  const filteredTableRows = useMemo(() => {
    const q = snapshot.search.trim().toLowerCase();
    return allTableRows.filter((row) => {
      if (selectedCatFilter !== 'all' && row.catId !== selectedCatFilter) return false;
      if (selectedStatusFilter !== 'all' && row.status !== selectedStatusFilter) return false;
      if (selectedLocationFilter !== 'all' && row.location !== selectedLocationFilter) return false;
      if (!q) return true;
      return `${row.name} ${row.catLabel} ${row.groupLabel} ${row.location} ${row.vendor} ${row.notes}`
        .toLowerCase()
        .includes(q);
    });
  }, [allTableRows, selectedCatFilter, selectedStatusFilter, selectedLocationFilter, snapshot.search]);

  const isTopDashboard = snapshot.level === 'top';
  const hasActiveFilters =
    selectedCatFilter !== 'all' ||
    selectedStatusFilter !== 'all' ||
    selectedLocationFilter !== 'all' ||
    snapshot.search.trim().length > 0;

  return (
    <div className="flex w-full flex-col gap-6" dir="rtl">
      {/* Header Row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              'circle-btn min-h-11 min-w-11 shrink-0',
              isTopDashboard && 'min-[769px]:hidden',
            )}
            id="eq-back-btn"
            aria-label="חזור"
            onClick={onBack}
          >
            <ArrowRight className="size-[var(--icon-md)]" aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <h1
              id="eq-page-title"
              className="m-0 text-[length:var(--text-page)] leading-tight font-bold tracking-tight text-[var(--eh-text)]"
            >
              {snapshot.pageTitle}
            </h1>
          </div>
        </div>

        {/* Recessed Search Bar */}
        <div className="flex h-12 w-full items-center gap-2.5 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-4 shadow-[var(--elev-inset)] md:max-w-lg md:flex-1 dark:border-white/[0.06]">
          <Search className="size-4 shrink-0 text-[var(--eh-text-muted)]" aria-hidden="true" />
          <Input
            id="eq-search-input"
            value={snapshot.search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="חיפוש ציוד, דגם, ספק או מיקום..."
            aria-label="חיפוש ציוד"
            className="h-auto min-w-0 flex-1 border-0 bg-transparent p-0 text-base shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent"
          />
          {snapshot.search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              id="eq-search-clear"
              aria-label="נקה חיפוש"
              onClick={() => onSearchChange('')}
              className="size-8 shrink-0 rounded-full text-[var(--eh-text-muted)] hover:text-[var(--eh-text)]"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {/* Top Level: Active Telemetry Dashboard */}
      {isTopDashboard && (
        <>
          {/* 1. Full-Width 4-Card KPI Telemetry Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Total Equipment */}
            <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-5 shadow-[var(--elev-raised)] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--eh-text-muted)]">סה&quot;כ ציוד</span>
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text-muted)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.07]">
                  <Layers className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="num-mono text-3xl font-bold tracking-tight text-[var(--eh-text)]" dir="ltr">
                  {telemetry.total}
                </span>
                <span className="text-xs text-[var(--eh-text-muted)]">פריטים רשומים</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--eh-surface-in)] shadow-[var(--elev-inset-sm)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: '100%',
                    background: 'var(--accent-grad)',
                    boxShadow: 'var(--led-glow-active)',
                  }}
                />
              </div>
            </div>

            {/* Operational with Radial Ring Gauge */}
            <div className="flex items-center justify-between gap-4 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-5 shadow-[var(--elev-raised)] dark:border-white/[0.07]">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--eh-text-muted)]">
                  <CheckCircle2 className="size-4 text-[var(--freq-m)]" aria-hidden="true" />
                  <span>תקין ופעיל</span>
                </div>
                <span className="num-mono text-3xl font-bold tracking-tight text-[var(--eh-text)]" dir="ltr">
                  {telemetry.operational}
                </span>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--eh-surface-in)] shadow-[var(--elev-inset-sm)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${telemetry.operationalPct}%`,
                      background: 'var(--accent-grad)',
                      boxShadow: 'var(--led-glow-active)',
                    }}
                  />
                </div>
              </div>
              <div
                className="grid size-16 shrink-0 place-items-center rounded-full"
                style={{
                  backgroundImage: `conic-gradient(var(--pal-blue) 0%, var(--pal-cyan) ${telemetry.operationalPct}%, var(--eh-surface-in) 0)`,
                  boxShadow: telemetry.operationalPct > 0 ? 'var(--led-glow-active)' : undefined,
                }}
              >
                <span className="num-mono grid size-[52px] place-items-center rounded-full bg-[var(--eh-surface)] text-xs font-bold text-[var(--eh-text)]" dir="ltr">
                  {telemetry.operationalPct}%
                </span>
              </div>
            </div>

            {/* Fault / In Maintenance */}
            <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-5 shadow-[var(--elev-raised)] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--eh-text-muted)]">בתקלה / בטיפול</span>
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text-muted)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.07]">
                  <AlertTriangle
                    className={cn('size-4', telemetry.faults > 0 && 'text-[var(--freq-q)]')}
                    aria-hidden="true"
                  />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="num-mono text-3xl font-bold tracking-tight text-[var(--eh-text)]" dir="ltr">
                  {telemetry.faults}
                </span>
                <span className="text-xs text-[var(--eh-text-muted)]">
                  <span className="num-mono" dir="ltr">{telemetry.faultGuideCount}</span> מדריכי תקלות
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--eh-surface-in)] shadow-[var(--elev-inset-sm)]">
                <div
                  className="h-full rounded-full bg-[var(--freq-q)]"
                  style={{
                    width: telemetry.total > 0 ? `${Math.min(100, (telemetry.faults / telemetry.total) * 100)}%` : '0%',
                  }}
                />
              </div>
            </div>

            {/* Pending Inspection */}
            <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-5 shadow-[var(--elev-raised)] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--eh-text-muted)]">ממתין לביקורת</span>
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text-muted)] shadow-[var(--elev-raised-sm)] dark:border-white/[0.07]">
                  <ClipboardCheck className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="num-mono text-3xl font-bold tracking-tight text-[var(--eh-text)]" dir="ltr">
                  {telemetry.pendingInspections}
                </span>
                <span className="text-xs text-[var(--eh-text-muted)]">טפסים החודש</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--eh-surface-in)] shadow-[var(--elev-inset-sm)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: telemetry.pendingInspections > 0 ? '45%' : '0%',
                    background: 'var(--accent-grad)',
                    boxShadow: telemetry.pendingInspections > 0 ? 'var(--led-glow-active)' : undefined,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 2. Upgraded 4 Category Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {snapshot.topCategories.map((cat) => {
              const isSelected = selectedCatFilter === cat.id;
              return (
                <div
                  key={cat.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedCatFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCatFilter((prev) => (prev === cat.id ? 'all' : cat.id));
                    }
                  }}
                  className={cn(
                    'flex cursor-pointer flex-col gap-4 rounded-[20px] border bg-[var(--eh-surface)] p-5 text-start shadow-[var(--elev-raised)] transition-all hover:bg-[var(--eh-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pal-blue)]',
                    isSelected
                      ? 'border-[var(--pal-blue)] shadow-[var(--led-glow-active)]'
                      : 'border-[var(--eh-hairline)] dark:border-white/[0.07]',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border shadow-[var(--elev-raised-sm)]',
                          isSelected
                            ? 'border-transparent text-white'
                            : 'border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--accent-text)] dark:border-white/[0.07]',
                        )}
                        style={
                          isSelected
                            ? { background: 'var(--accent-grad)', boxShadow: 'var(--led-glow-active)' }
                            : undefined
                        }
                      >
                        <EquipmentIcon name={cat.icon} size="var(--icon-lg)" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="m-0 text-base font-bold text-[var(--eh-text)]">
                          {cat.label}
                        </h2>
                        {cat.faultCount > 0 ? (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[var(--freq-q)]">
                            <Activity className="size-3" aria-hidden="true" />
                            <span className="num-mono" dir="ltr">{cat.faultCount}</span> תקלות פתוחות
                          </span>
                        ) : (
                          <span className="mt-0.5 block text-xs text-[var(--eh-text-muted)]">
                            ללא תקלות פתוחות
                          </span>
                        )}
                      </div>
                    </div>

                    <Badge
                      variant="outline"
                      className="num-mono inline-flex h-6 min-w-8 shrink-0 items-center justify-center rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2 text-xs font-semibold text-[var(--eh-text)] shadow-[var(--elev-inset-sm)] dark:border-white/[0.07]"
                    >
                      <span dir="ltr">{cat.count}</span>
                    </Badge>
                  </div>

                  {/* Clickable sub-category chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subCategories.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenGroup(sub.id, cat.id);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 py-1 text-xs font-medium text-[var(--eh-text)] transition-colors hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.06]"
                      >
                        <span>{sub.label}</span>
                        <span className="num-mono text-[11px] text-[var(--eh-text-muted)]" dir="ltr">
                          {sub.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-[var(--eh-hairline)] pt-2.5 text-xs dark:border-white/[0.06]">
                    <span className="text-[var(--eh-text-muted)]">
                      {isSelected ? 'מסונן בטבלה למטה' : 'לחץ לסינון בטבלה'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTopCat(cat.id);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
                    >
                      <span>פתח קטגוריה</span>
                      <ChevronLeft className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3. Quick Filter Pills Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCatFilter('all')}
                className={cn(
                  'min-h-9 rounded-full border px-3.5 text-xs font-medium transition-all',
                  selectedCatFilter === 'all'
                    ? 'border-[var(--eh-led-hairline)] bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--led-glow-active)]'
                    : 'border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)] shadow-[var(--elev-inset-sm)] hover:text-[var(--eh-text)]',
                )}
              >
                הכל (<span className="num-mono" dir="ltr">{allTableRows.length}</span>)
              </button>
              {snapshot.topCategories.map((cat) => (
                <button
                  key={`pill-${cat.id}`}
                  type="button"
                  onClick={() =>
                    setSelectedCatFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  className={cn(
                    'min-h-9 rounded-full border px-3.5 text-xs font-medium transition-all',
                    selectedCatFilter === cat.id
                      ? 'border-[var(--eh-led-hairline)] bg-[var(--eh-surface)] text-[var(--accent-text)] shadow-[var(--led-glow-active)]'
                      : 'border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-[var(--eh-text-muted)] shadow-[var(--elev-inset-sm)] hover:text-[var(--eh-text)]',
                  )}
                >
                  {cat.label}
                </button>
              ))}
              {uniqueLocations.length > 0 && (
                <select
                  aria-label="סינון לפי מיקום"
                  value={selectedLocationFilter}
                  onChange={(e) => setSelectedLocationFilter(e.target.value)}
                  className="h-9 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-3 text-xs font-medium text-[var(--eh-text)] shadow-[var(--elev-inset-sm)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--pal-blue)] dark:border-white/[0.06]"
                >
                  <option value="all">כל המיקומים</option>
                  {uniqueLocations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCatFilter('all');
                    setSelectedStatusFilter('all');
                    setSelectedLocationFilter('all');
                    onSearchChange('');
                  }}
                  className="min-h-9 rounded-full px-3 text-xs font-medium text-[var(--accent-text)] hover:underline"
                >
                  נקה סינונים
                </button>
              )}
            </div>
            <span className="text-xs text-[var(--eh-text-muted)]">
              מציג <span className="num-mono font-semibold text-[var(--eh-text)]" dir="ltr">{filteredTableRows.length}</span> מתוך{' '}
              <span className="num-mono" dir="ltr">{allTableRows.length}</span> פריטים
            </span>
          </div>

          {/* 4. Immediate Equipment List (Cards on Mobile, Full-Width Table on Desktop) */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredTableRows.length === 0 ? (
              <div className="rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-5 py-10 text-center text-sm text-[var(--eh-text-muted)] shadow-[var(--elev-raised)] dark:border-white/[0.07]">
                לא נמצאו פריטי ציוד התואמים לסינון שנבחר
              </div>
            ) : (
              filteredTableRows.map((row) => (
                <button
                  key={`m-${row.key}`}
                  type="button"
                  disabled={!row.groupId}
                  onClick={() => row.groupId && onOpenGroup(row.groupId, row.catId)}
                  className="flex w-full items-center justify-between gap-3 rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] p-4 text-start shadow-[var(--elev-raised)] transition-colors hover:bg-[var(--eh-surface-hover)] dark:border-white/[0.07]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[var(--eh-text)]">
                      {row.name}
                    </div>
                    <div className="mt-1 truncate text-xs text-[var(--eh-text-muted)]">
                      {row.location} · {row.catLabel}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--eh-text)] dark:border-white/[0.07]">
                        <span
                          className={cn(
                            'size-1.5 rounded-full',
                            row.status === 'operational'
                              ? 'bg-[var(--freq-m)]'
                              : row.status === 'fault'
                                ? 'bg-[var(--freq-q)]'
                                : 'bg-[var(--freq-y)]',
                          )}
                          aria-hidden="true"
                        />
                        {row.statusLabel}
                      </span>
                      {row.lastService !== '—' && (
                        <span className="num-mono text-[11px] text-[var(--eh-text-muted)]" dir="ltr">
                          {row.lastService}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronLeft className="size-4 shrink-0 text-[var(--eh-text-muted)]" aria-hidden="true" />
                </button>
              ))
            )}
          </div>

          <section className="hidden overflow-hidden rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] shadow-[var(--elev-raised)] md:block dark:border-white/[0.07]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-start text-sm">
                <thead>
                  <tr className="border-b border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] text-xs font-semibold text-[var(--eh-text-muted)] dark:border-white/[0.07]">
                    <th className="px-5 py-3.5 text-start">שם / דגם</th>
                    <th className="px-4 py-3.5 text-start">קטגוריה</th>
                    <th className="px-4 py-3.5 text-start">מיקום</th>
                    <th className="px-4 py-3.5 text-start">סטטוס</th>
                    <th className="px-4 py-3.5 text-start">ביקורת אחרונה</th>
                    <th className="px-4 py-3.5 text-end">פעולה</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--eh-hairline)] dark:divide-white/[0.06]">
                  {filteredTableRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-[var(--eh-text-muted)]"
                      >
                        לא נמצאו פריטי ציוד התואמים לסינון שנבחר
                      </td>
                    </tr>
                  ) : (
                    filteredTableRows.map((row) => (
                      <tr
                        key={row.key}
                        className="transition-colors hover:bg-[var(--eh-surface-hover)]"
                      >
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[var(--eh-text)]">{row.name}</div>
                          <div className="mt-0.5 text-xs text-[var(--eh-text-muted)]">
                            {row.groupLabel}
                            {row.vendor !== '—' ? ` · ${row.vendor}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 py-0.5 text-xs font-medium text-[var(--eh-text)] dark:border-white/[0.07]">
                            {row.catLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[var(--eh-text)]">{row.location}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--eh-text)] dark:border-white/[0.07]">
                            <span
                              className={cn(
                                'size-2 rounded-full',
                                row.status === 'operational'
                                  ? 'bg-[var(--freq-m)]'
                                  : row.status === 'fault'
                                    ? 'bg-[var(--freq-q)]'
                                    : 'bg-[var(--freq-y)]',
                              )}
                              aria-hidden="true"
                            />
                            {row.statusLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="num-mono text-xs text-[var(--eh-text-muted)]"
                            dir="ltr"
                          >
                            {row.lastService}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!row.groupId}
                            onClick={() => row.groupId && onOpenGroup(row.groupId, row.catId)}
                            className="min-h-8 gap-1 rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-3 text-xs font-medium shadow-[var(--elev-raised-sm)] hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] dark:border-white/[0.08]"
                          >
                            <span>פרטים</span>
                            <ChevronLeft className="size-3.5" aria-hidden="true" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Existing Drill-Down Levels */}
      {!isTopDashboard && (
        <div id="eq-content-wrap" className="w-full">
          {snapshot.level === 'locations' &&
            (snapshot.locations.length ? (
              <Card className="eq-list-card gap-0 overflow-hidden p-0">
                {snapshot.locations.map((loc, idx) => (
                  <div key={`${loc.name}-${loc.index}`}>
                    {idx > 0 && <Separator />}
                    <button
                      type="button"
                      className="loc-row max-md:min-h-11"
                      onClick={() => onOpenLocation(loc.index)}
                    >
                      <span>{loc.name}</span>
                      <ChevronLeft
                        className="size-4 shrink-0 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                ))}
              </Card>
            ) : (
              <div className="empty-state">
                לא נמצאו מיקומים עבור &quot;{snapshot.search}&quot;
              </div>
            ))}

          {snapshot.level === 'search' &&
            (snapshot.gridItems.length ? (
              <div className="eq12-grid">
                {snapshot.gridItems.map((g) => (
                  <button
                    key={`${g.catId ?? 'cat'}-${g.id}`}
                    type="button"
                    className="eq12-card max-md:min-h-11"
                    onClick={() => onOpenGroup(g.id, g.catId)}
                  >
                    <span className="eq12-icon">
                      <EquipmentIcon name={g.icon} size="var(--icon-lg)" />
                    </span>
                    <strong>{g.label}</strong>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                לא נמצא ציוד או מיקום עבור &quot;{snapshot.search}&quot;
              </div>
            ))}

          {snapshot.level === 'category' && (
            <div className={snapshot.isFourGrid ? 'eq4-grid' : 'eq12-grid'}>
              {snapshot.gridItems.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={cn(
                    snapshot.isFourGrid ? 'eq4-card' : 'eq12-card',
                    'max-md:min-h-11',
                  )}
                  onClick={() => onOpenGroup(g.id)}
                >
                  <span className={snapshot.isFourGrid ? 'eq4-icon' : 'eq12-icon'}>
                    <EquipmentIcon
                      name={g.icon}
                      size={snapshot.isFourGrid ? 'var(--icon-xl)' : 'var(--icon-lg)'}
                    />
                  </span>
                  <strong>{g.label}</strong>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
