import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ListSearchProps {
  prefix: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export function ListSearch({ prefix, label, placeholder, value, onChange }: ListSearchProps) {
  return (
    <div className="search-bar">
      <Search className="size-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
      <Input
        id={prefix + '-search-input'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-auto border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="search-clear-btn"
        hidden={!value}
        id={prefix + '-search-clear'}
        aria-label="נקה חיפוש"
        onClick={() => onChange('')}
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
