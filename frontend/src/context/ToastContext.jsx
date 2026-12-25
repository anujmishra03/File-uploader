import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X, ExternalLink } from 'lucide-react';

const ToastContext = createContext(null);

let nextToastId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    ({ type = 'info', title, message, action, duration = 5000 }) => {
      const id = nextToastId++;
      setToasts((current) => [...current.slice(-3), { id, type, title, message, action }]);
      const timer = window.setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);
      return id;
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (title, message, options) => push({ type: 'success', title, message, ...options }),
      error: (title, message, options) => push({ type: 'error', title, message, duration: 7000, ...options }),
      info: (title, message, options) => push({ type: 'info', title, message, ...options }),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:right-6 sm:px-0"
      >
        {toasts.map((item) => {
          const Icon =
            item.type === 'success'
              ? CheckCircle2
              : item.type === 'error'
                ? AlertCircle
                : Info;
          const iconColor =
            item.type === 'success'
              ? 'text-emerald-600 dark:text-emerald-400'
              : item.type === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-accent';

          return (
            <div
              key={item.id}
              role="status"
              className="pointer-events-auto animate-fade-in flex items-start gap-3 rounded-xl border border-line-strong bg-surface p-4 shadow-elevated"
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                {item.title && (
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                )}
                {item.message && (
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-secondary">{item.message}</p>
                )}
                {item.action && (
                  <button
                    type="button"
                    onClick={() => {
                      item.action.onClick?.();
                      dismiss(item.id);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover"
                  >
                    {item.action.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
