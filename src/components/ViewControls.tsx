import type { ReactNode } from 'react';
import { AlertTriangle, Info, Search, X, type LucideIcon } from 'lucide-react';
import { NeuCard, SegmentedPill } from './ui/neumorphic';

interface HeaderProps {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}

export function ViewHeader({ icon: Icon, title, description, children }: HeaderProps) {
  return (
    <div className="card view-header">
      <div>
        <h1><Icon size={20} aria-hidden="true" />{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}

interface SearchProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, placeholder, value, onChange }: SearchProps) {
  return (
    <div className="search-field">
      <Search size={16} aria-hidden="true" />
      <input className="input-recessed" aria-label={label} placeholder={placeholder}
        value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

interface EmptyProps {
  children: ReactNode;
  onReset: () => void;
  inTable?: boolean;
}

export function EmptyState({ children, onReset, inTable = false }: EmptyProps) {
  return (
    <div className={inTable ? 'empty-state-card' : 'card empty-state-card'}>
      <div role="status">{children}</div>
      <button type="button" className="btn-tactile" onClick={onReset}>
        {inTable ? 'נקה סינון' : 'נקה חיפוש'}
      </button>
    </div>
  );
}

interface SegmentProps<T extends string> {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentProps<T>) {
  return (
    <SegmentedPill<T>
      className="recessed"
      mode="group"
      aria-label={label}
      value={value}
      onChange={onChange}
      options={options.map((option) => ({ value: option.id, label: option.label }))}
    />
  );
}

interface ActionProps {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
}

export function ActionCard({ children, onClick, pressed }: ActionProps) {
  return (
    <NeuCard
      variant="sm"
      radius="md"
      className="card action-card"
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </NeuCard>
  );
}

interface MetricProps extends Omit<ActionProps, 'children'> {
  title: string;
  value: ReactNode;
  detail: ReactNode;
  icon: ReactNode;
  tone?: 'ok' | 'err';
}

export function MetricCard({ title, value, detail, icon, tone, onClick }: MetricProps) {
  return (
    <ActionCard onClick={onClick}>
      <span className="metric-row">{title}{icon}</span>
      <span className="mono metric-value" data-tone={tone}>{value}</span>
      <span className="metric-detail">{detail}</span>
    </ActionCard>
  );
}

interface NoticeProps {
  children: ReactNode;
  tone?: 'info' | 'warn';
  dismiss?: { label: string; onClick: () => void };
}

export function Notice({ children, tone = 'warn', dismiss }: NoticeProps) {
  const Icon = tone === 'warn' ? AlertTriangle : Info;
  return (
    <div className="card-sm no-print notice" data-tone={tone}>
      <Icon size={18} aria-hidden="true" />
      <span role={tone === 'warn' ? 'alert' : 'status'}>{children}</span>
      {dismiss && (
        <button type="button" className="btn-tactile" aria-label={dismiss.label} onClick={dismiss.onClick}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}
