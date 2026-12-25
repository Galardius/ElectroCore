import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
} from 'react';

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/* -------------------------------------------------------------------------- */
/* NeuCard                                                                    */
/* -------------------------------------------------------------------------- */

export type NeuCardVariant = 'default' | 'sm' | 'recessed';
export type NeuCardRadius = 'lg' | 'md';

export interface NeuCardProps extends HTMLAttributes<HTMLElement> {
  variant?: NeuCardVariant;
  radius?: NeuCardRadius;
  interactive?: boolean;
  /** Optional element override when a card wraps other interactive controls */
  as?: 'div' | 'section' | 'article' | 'button';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export function NeuCard({
  variant = 'default',
  radius = 'lg',
  interactive = false,
  as,
  type = 'button',
  disabled = false,
  className,
  onClick,
  onKeyDown,
  children,
  ...rest
}: NeuCardProps) {
  const isInteractive = interactive || Boolean(onClick) || as === 'button';
  const resolvedTag = as ?? (isInteractive ? 'button' : 'div');
  const sharedClass = cx('neu-card', className);

  if (resolvedTag === 'button') {
    return (
      <button
        type={type}
        disabled={disabled}
        className={sharedClass}
        data-variant={variant}
        data-radius={radius}
        data-interactive="true"
        onClick={onClick}
        onKeyDown={onKeyDown}
        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (!isInteractive || disabled || event.defaultPrevented) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const Tag = resolvedTag;

  return (
    <Tag
      className={sharedClass}
      data-variant={variant}
      data-radius={radius}
      data-interactive={isInteractive ? 'true' : undefined}
      role={isInteractive ? rest.role ?? 'button' : rest.role}
      tabIndex={isInteractive && !disabled ? rest.tabIndex ?? 0 : rest.tabIndex}
      aria-disabled={isInteractive && disabled ? true : undefined}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* IconWell                                                                   */
/* -------------------------------------------------------------------------- */

export type IconWellSize = 'md' | 'lg';

export interface IconWellProps extends HTMLAttributes<HTMLSpanElement> {
  /** 'md' = 44px, 'lg' = 48px */
  size?: IconWellSize;
  children: ReactNode;
}

export function IconWell({
  size = 'md',
  className,
  children,
  'aria-label': ariaLabel,
  ...rest
}: IconWellProps) {
  return (
    <span
      className={cx('neu-icon-well', className)}
      data-size={size}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      {...rest}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* CircleButton                                                               */
/* -------------------------------------------------------------------------- */

export interface CircleButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Required for accessible icon-only hardware buttons */
  'aria-label': string;
  pressed?: boolean;
  children: ReactNode;
}

export function CircleButton({
  pressed,
  type = 'button',
  className,
  children,
  'aria-label': ariaLabel,
  ...rest
}: CircleButtonProps) {
  return (
    <button
      type={type}
      className={cx('neu-circle-btn', className)}
      aria-label={ariaLabel}
      aria-pressed={pressed}
      {...rest}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* SegmentedPill                                                              */
/* -------------------------------------------------------------------------- */

export interface SegmentedPillOption<T extends string = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
}

export interface SegmentedPillProps<T extends string = string> {
  options: ReadonlyArray<SegmentedPillOption<T>>;
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
  /** 'tablist' uses role="tab" + aria-selected; 'group' uses aria-pressed */
  mode?: 'tablist' | 'group';
  className?: string;
}

export function SegmentedPill<T extends string = string>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  mode = 'tablist',
  className,
}: SegmentedPillProps<T>) {
  const isTablist = mode === 'tablist';

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isTablist) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    const enabledOptions = options.filter((option) => !option.disabled);
    if (enabledOptions.length < 2) return;

    const currentIndex = enabledOptions.findIndex(
      (option) => option.value === value
    );
    if (currentIndex === -1) return;

    const isRtl =
      event.currentTarget.closest('[dir]')?.getAttribute('dir') === 'rtl' ||
      document.documentElement.getAttribute('dir') === 'rtl';

    const step =
      event.key === 'ArrowRight' ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
    const nextIndex =
      (currentIndex + step + enabledOptions.length) % enabledOptions.length;

    event.preventDefault();
    const nextOption = enabledOptions[nextIndex];
    onChange(nextOption.value);

    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>(
      'button:not(:disabled)'
    );
    buttons[nextIndex]?.focus();
  };

  return (
    <div
      className={cx('neu-segmented', className)}
      role={isTablist ? 'tablist' : 'group'}
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            className="neu-segmented-option"
            role={isTablist ? 'tab' : undefined}
            aria-selected={isTablist ? active : undefined}
            aria-pressed={!isTablist ? active : undefined}
            aria-label={option['aria-label']}
            disabled={option.disabled}
            tabIndex={isTablist ? (active ? 0 : -1) : undefined}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
