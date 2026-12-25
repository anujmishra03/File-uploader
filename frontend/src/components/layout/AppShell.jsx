import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  FolderOpen,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import Brand from '../Brand';
import ThemeToggle from '../ui/ThemeToggle';
import FloatingMascot from '../mascot/FloatingMascot';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload', icon: UploadCloud },
  { to: '/files', label: 'My Files', icon: FolderOpen },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

function NavList({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-0.5">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-all duration-150 ${
              isActive
                ? 'bg-accent/10 text-accent'
                : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent"
                />
              )}
              <Icon
                className={`h-[17px] w-[17px] transition-colors ${
                  isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink-secondary'
                }`}
                strokeWidth={1.9}
              />
              <span className="flex-1">{label}</span>
              {isActive && <span className="h-1.5 w-1.5 rounded-full bg-crimson-500/85" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentNav = navItems.find((item) => location.pathname.startsWith(item.to));

  const handleLogout = () => {
    logout();
    toast.info('Signed out', 'Your local session has been cleared.');
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || user?.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Brand to="/dashboard" />
      </div>

      <div className="px-3 py-5">
        <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Workspace
        </p>
        <NavList onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="mt-auto border-t border-line p-3.5">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-[11px] font-semibold text-accent">
            {initials || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-ink">
              {user?.name || 'Account'}
            </p>
            <p className="truncate text-[11.5px] text-ink-muted">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
        >
          <LogOut className="h-[16px] w-[16px]" strokeWidth={1.9} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="theme-transition min-h-screen bg-canvas text-ink">
      {/* Desktop sidebar */}
      <aside className="theme-transition fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-line bg-surface lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="animate-backdrop-fade absolute inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="animate-fade-in absolute inset-y-0 left-0 w-64 border-r border-line-strong bg-surface shadow-panel">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-60">
        <header className="theme-transition sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-ink-secondary hover:bg-surface-subtle hover:text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Brand to="/dashboard" />
            </div>
            <div className="hidden items-center gap-1.5 text-[13px] text-ink-muted lg:flex">
              <span>Vaultly</span>
              <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />
              <span className="font-medium text-ink">
                {currentNav?.label || 'Workspace'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Secure session
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="rounded-lg p-2 text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink lg:hidden"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <main
          key={location.pathname}
          className="animate-page-enter relative mx-auto w-full max-w-6xl px-4 pb-24 pt-7 sm:px-8 sm:pt-9"
        >
          <Outlet />
        </main>
      </div>

      {/* Presentation-only floating mascot helper */}
      <FloatingMascot />
    </div>
  );
}
