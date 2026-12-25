const styles = {
  neutral: 'bg-surface-subtle text-ink-secondary border-line',
  brand: 'bg-accent/10 text-accent border-accent/20',
  green:
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  rose: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
  amber: 'bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-300',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
