import { Link, useNavigate } from 'react-router-dom';
import {
  UserRound,
  Mail,
  Fingerprint,
  Clock3,
  LogOut,
  ShieldCheck,
  Info,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatDate';

export default function ProfilePage() {
  const { user, tokenExpiresAt, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('Signed out', 'Your local session has been cleared.');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Profile & Settings"
        description="Account information and session controls."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card-base p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-base font-semibold text-accent">
                {(user?.name || user?.email || 'U')
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join('')}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-ink">
                  {user?.name || 'Account'}
                </h2>
                <p className="mt-0.5 truncate text-sm text-ink-secondary">{user?.email}</p>
              </div>
              <Badge tone="green" className="ml-auto hidden sm:inline-flex">
                Authenticated
              </Badge>
            </div>

            <dl className="mt-6 divide-y divide-line border-t border-line">
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <UserRound className="h-4 w-4 text-ink-muted" />
                  Name
                </dt>
                <dd className="text-[13.5px] font-medium text-ink">{user?.name || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <Mail className="h-4 w-4 text-ink-muted" />
                  Email
                </dt>
                <dd className="text-[13.5px] font-medium text-ink">{user?.email || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <Fingerprint className="h-4 w-4 text-ink-muted" />
                  User ID
                </dt>
                <dd className="break-all font-mono text-xs text-ink-secondary">{user?.id || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <Clock3 className="h-4 w-4 text-ink-muted" />
                  Session expires
                </dt>
                <dd className="tabular-nums text-[13.5px] font-medium text-ink">
                  {tokenExpiresAt ? formatDate(tokenExpiresAt, { includeTime: true }) : 'Unknown'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <p className="text-xs text-ink-muted">
                Signing out clears the token stored in this browser.
              </p>
              <Button variant="danger-soft" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  About account management
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
                  The connected API currently provides registration and login only.
                  Editing your name or email, changing your password, and account
                  recovery are not supported by the backend, so those options are
                  intentionally not shown here.
                </p>
                <p className="mt-2 text-xs text-ink-muted">
                  Your file library is available in{' '}
                  <Link to="/files" className="font-medium text-accent hover:underline">
                    My Files
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="card-base h-fit p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-ink">Security active</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>Authorization via Bearer JWT on every file request</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>All file queries scoped to your user ID</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>Binary signature, MIME and extension validation on upload</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>Per-operation and per-user rate limits enforced server-side</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>Cloudinary rollback if metadata saving fails</span>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
