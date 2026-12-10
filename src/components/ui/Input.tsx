import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputColor = 'neutral' | 'primary' | 'accent';

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize;
  color?: InputColor;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  prefix?: string;
  suffix?: string;
  showSteppers?: boolean;
  onStep?: (delta: number) => void;
  error?: boolean;
  fullWidth?: boolean;
}

const sizeClasses: Record<InputSize, string> = {
  sm: 'h-8 text-xs rounded-[var(--radius-sm)]',
  md: 'h-9 text-sm rounded-[var(--radius-md)]',
  lg: 'h-10 text-sm rounded-[var(--radius-md)]',
};

const colorClasses: Record<InputColor, string> = {
  neutral:
    'border-[var(--border-default)] bg-[var(--bg-surface)] focus-within:border-[var(--color-primary)]',
  primary:
    'border-[var(--color-primary)] bg-[var(--color-primary-soft)] focus-within:border-[var(--color-primary)]',
  accent:
    'border-[var(--color-accent)] bg-[var(--color-accent-soft)] focus-within:border-[var(--color-accent)]',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = 'text',
    size = 'md',
    color = 'neutral',
    leftIcon,
    rightIcon,
    prefix,
    suffix,
    showSteppers = false,
    onStep,
    error = false,
    fullWidth = true,
    disabled = false,
    className = '',
    ...props
  },
  ref,
) {
  const isNumber = type === 'number';

  return (
    <div
      className={`inline-flex items-center overflow-hidden border transition-colors ${
        fullWidth ? 'w-full' : ''
      } ${
        error
          ? 'border-[var(--color-danger)] bg-[var(--bg-surface)]'
          : colorClasses[color]
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${sizeClasses[size]} ${className}`}
    >
      {leftIcon && (
        <span className="flex shrink-0 items-center pl-2.5 text-[var(--icon-muted)]">
          {leftIcon}
        </span>
      )}

      {prefix && (
        <span className="shrink-0 pl-3 text-xs font-medium text-[var(--text-muted)] select-none">
          {prefix}
        </span>
      )}

      <input
        ref={ref}
        type={type}
        disabled={disabled}
        className={`h-full min-w-0 flex-1 bg-transparent px-3 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed ${
          leftIcon || prefix ? 'pl-2' : ''
        } ${rightIcon || suffix || (isNumber && showSteppers) ? 'pr-2' : ''}`}
        {...props}
      />

      {suffix && (
        <span className="shrink-0 pr-2.5 text-xs font-medium text-[var(--text-muted)] select-none">
          {suffix}
        </span>
      )}

      {rightIcon && (
        <span className="flex shrink-0 items-center pr-2.5 text-[var(--icon-muted)]">
          {rightIcon}
        </span>
      )}

      {isNumber && showSteppers && onStep && (
        <div className="flex h-full shrink-0 items-center border-l border-[var(--border-default)]">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onStep(-1)}
            aria-label="Decrease value"
            className="flex h-full w-7 cursor-pointer items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onStep(1)}
            aria-label="Increase value"
            className="flex h-full w-7 cursor-pointer items-center justify-center border-l border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
});
