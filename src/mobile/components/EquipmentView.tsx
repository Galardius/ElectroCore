import {
  AirVent,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpFromLine,
  ArrowUpToLine,
  AudioWaveform,
  BedDouble,
  Blend,
  ChefHat,
  ChevronLeft,
  CookingPot,
  Disc3,
  Droplets,
  Elevator,
  Gauge,
  Grid3x3,
  Heater,
  Hospital,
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
  return (
    <>
      <div className="view-header no-end">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="circle-btn min-h-11 min-w-11"
          id="eq-back-btn"
          aria-label="חזור"
          onClick={onBack}
        >
          <ArrowRight className="size-[var(--icon-md)]" aria-hidden="true" />
        </Button>
        <h1 id="eq-page-title">{snapshot.pageTitle}</h1>
        <span />
      </div>

      <div className="search-bar">
        <Search className="size-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <Input
          type="text"
          id="eq-search-input"
          value={snapshot.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="חיפוש ציוד, דגם או מיקום..."
          aria-label="חיפוש ציוד"
          className="h-auto border-0 bg-transparent px-0 py-0 text-base shadow-none focus-visible:ring-0 md:text-sm"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn('search-clear-btn min-h-11 min-w-11 md:min-h-9 md:min-w-9', snapshot.search.trim() && 'visible')}
          id="eq-search-clear"
          aria-label="נקה חיפוש"
          onClick={() => onSearchChange('')}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div id="eq-content-wrap">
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
                  <EquipmentIcon name={g.icon} size={snapshot.isFourGrid ? 'var(--icon-xl)' : 'var(--icon-lg)'} />
                </span>
                <strong>{g.label}</strong>
              </button>
            ))}
          </div>
        )}

        {snapshot.level === 'top' && (
          <div className="eq4-grid">
            {snapshot.topCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="eq4-card max-md:min-h-11"
                onClick={() => onOpenTopCat(cat.id)}
              >
                <span className="eq4-icon">
                  <EquipmentIcon name={cat.icon} size="var(--icon-xl)" />
                </span>
                <strong>{cat.label}</strong>
                <span className="eq-preview" aria-hidden="true">
                  {cat.preview}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
