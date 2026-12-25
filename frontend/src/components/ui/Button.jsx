import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-accent text-white hover:bg-accent-hover shadow-sm focus-visible:ring-accent',
  secondary:
    'bg-surface text-ink border border-line hover:bg-surface-subtle hover:border-line-strong focus-visible:ring-accent',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink focus-visible:ring-accent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm focus-visible:ring-rose-500',
  'danger-soft':
    'bg-rose-500/10 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300 focus-visible:ring-rose-500',
};

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  lg: 'h-10 px-5 text-sm gap-2 rounded-lg',
  icon: 'h-9 w-9 rounded-lg justify-center',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
