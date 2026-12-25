import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to day theme' : 'Switch to night theme'}
      title={isDark ? 'Switch to day theme' : 'Switch to night theme'}
      className={`relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-line bg-surface text-ink-secondary transition-all duration-200 hover:border-line-strong hover:bg-surface-subtle hover:text-ink active:scale-95 ${className}`}
    >
      <Sun
        className={`h-[17px] w-[17px] transition-all duration-300 ${
          isDark
            ? 'rotate-90 scale-0 opacity-0'
            : 'rotate-0 scale-100 opacity-100 text-amber-600'
        }`}
        strokeWidth={1.9}
      />
      <Moon
        className={`absolute h-[16px] w-[16px] transition-all duration-300 ${
          isDark
            ? 'rotate-0 scale-100 opacity-100 text-indigo-300'
            : '-rotate-90 scale-0 opacity-0'
        }`}
        strokeWidth={1.9}
      />
    </button>
  );
}
