import { useId, useState, type ReactNode } from 'react';
import { ArrowLeft, Minus, Plus, Settings2, X } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

export function LogoMark({ size = 30 }: { size?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id={`lm-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill={`url(#lm-${id})`} />
      <path
        d="M19 44V22.5c0-1.4 1.7-2 2.6-1l20.8 21.4V20"
        fill="none"
        stroke="#fff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46.5" cy="45.5" r="3.8" fill="#fff" />
    </svg>
  );
}

export function Logo({ size = 30, subtitle = false }: { size?: number; subtitle?: boolean }) {
  return (
    <div className="logo" aria-label="Продукты на неделю">
      <LogoMark size={size} />
      {!subtitle && (
        <span className="logo-word">
          продукты<span className="logo-word-light"> на неделю</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Store mark                                                          */
/* ------------------------------------------------------------------ */

const STORE_LOGO_ASPECT: Record<string, number> = {
  magnit: 250 / 47,
  pyaterochka: 202 / 48,
  lenta: 252 / 42,
};

export function StoreMark({ mark, storeId, size = 44 }: { mark: string; storeId: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const aspect = STORE_LOGO_ASPECT[storeId] ?? 1;
  if (failed) {
    return (
      <span
        className={`store-mark store-mark--fallback store-mark--${storeId}`}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.42), borderRadius: Math.round(size * 0.32) }}
        aria-hidden="true"
      >
        {mark}
      </span>
    );
  }
  return (
    <span
      className={`store-mark store-mark--${storeId}`}
      style={{ width: Math.round(size * aspect * 0.66 + 12), height: size, borderRadius: Math.max(8, Math.round(size * 0.3)) }}
      aria-hidden="true"
    >
      <img src={`${import.meta.env.BASE_URL}logos/${storeId}.svg`} alt="" draggable={false} onError={() => setFailed(true)} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Dish image with graceful fallback                                   */
/* ------------------------------------------------------------------ */

export function DishImage({
  src,
  alt,
  emoji,
  className = '',
}: {
  src: string;
  alt: string;
  emoji: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`dish-img ${className}`}>
      {!failed ? (
        <img src={src} alt={alt} loading="lazy" draggable={false} onError={() => setFailed(true)} />
      ) : (
        <div className="dish-fallback" aria-label={alt}>
          <span>{emoji}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Top bar                                                             */
/* ------------------------------------------------------------------ */

export function TopBar({
  onBack,
  center,
  onOpenSettings,
  right,
  transparent = false,
}: {
  onBack?: () => void;
  center?: ReactNode;
  onOpenSettings?: () => void;
  right?: ReactNode;
  transparent?: boolean;
}) {
  return (
    <header className={`topbar ${transparent ? 'topbar--transparent' : ''}`}>
      <div className="topbar-side">
        {onBack ? (
          <button type="button" className="icon-btn glass" onClick={onBack} aria-label="Назад">
            <ArrowLeft size={20} strokeWidth={2.2} />
          </button>
        ) : (
          <span className="topbar-spacer" />
        )}
      </div>
      <div className="topbar-center">{center ?? <Logo size={26} />}</div>
      <div className="topbar-side topbar-side--right">
        {right ??
          (onOpenSettings ? (
            <button type="button" className="icon-btn glass" onClick={onOpenSettings} aria-label="Настройки">
              <Settings2 size={19} strokeWidth={2} />
            </button>
          ) : (
            <span className="topbar-spacer" />
          ))}
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  icon,
  variant = 'primary',
  className = '',
  type = 'button',
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  variant?: 'primary' | 'dark' | 'ghost' | 'danger';
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      <span className="btn-label">{children}</span>
    </button>
  );
}

export function IconButton({
  children,
  onClick,
  label,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button type="button" className={`icon-btn glass ${className}`} onClick={onClick} aria-label={label}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Sheet                                                               */
/* ------------------------------------------------------------------ */

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="sheet-layer" role="presentation">
      <div className="sheet-backdrop" onClick={onClose} />
      <section className="sheet" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'Окно'}>
        <div className="sheet-grabber" />
        <div className="sheet-head">
          <h2 className="sheet-title">{title}</h2>
          <button type="button" className="icon-btn glass icon-btn--sm" onClick={onClose} aria-label="Закрыть">
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control                                                   */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <div
      className="segmented"
      role="tablist"
      aria-label={ariaLabel}
      style={{ ['--seg-index' as string]: index, ['--seg-count' as string]: options.length }}
    >
      <span className="segmented-thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={`segmented-btn ${value === option.value ? 'is-active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stepper                                                             */
/* ------------------------------------------------------------------ */

export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  size = 'md',
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  size?: 'md' | 'sm';
}) {
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="stepper-btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Уменьшить: ${label}`}
      >
        <Minus size={size === 'sm' ? 16 : 18} strokeWidth={2.4} />
      </button>
      <span className="stepper-value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="stepper-btn stepper-btn--plus"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Увеличить: ${label}`}
      >
        <Plus size={size === 'sm' ? 16 : 18} strokeWidth={2.4} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress bar                                                        */
/* ------------------------------------------------------------------ */

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-label={label ?? 'Прогресс'}
    >
      <span className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
