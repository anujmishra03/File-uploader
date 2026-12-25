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
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-lg font-semibold text-brand-700">
                {(user?.name || user?.email || 'U')
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join('')}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {user?.name || 'Account'}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>
              </div>
              <Badge tone="green" className="ml-auto hidden sm:inline-flex">
                Authenticated
              </Badge>
            </div>

            <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500">
                  <UserRound className="h-4 w-4 text-slate-400" />
                  Name
                </dt>
                <dd className="text-sm font-medium text-slate-900">{user?.name || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500">
                  <Mail className="h-4 w-4 text-slate-400" />
                  Email
                </dt>
                <dd className="text-sm font-medium text-slate-900">{user?.email || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500">
                  <Fingerprint className="h-4 w-4 text-slate-400" />
                  User ID
                </dt>
                <dd className="break-all font-mono text-xs text-slate-700">{user?.id || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock3 className="h-4 w-4 text-slate-400" />
                  Session expires
                </dt>
                <dd className="text-sm font-medium text-slate-900">
                  {tokenExpiresAt ? formatDate(tokenExpiresAt, { includeTime: true }) : 'Unknown'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-500">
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
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  About account management
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  The connected API currently provides registration and login only.
                  Editing your name or email, changing your password, and account
                  recovery are not supported by the backend, so those options are
                  intentionally not shown here.
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Your file library is available in{' '}
                  <Link to="/files" className="font-medium text-brand-600 hover:underline">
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
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h2 className="text-sm font-semibold text-slate-900">Security active</h2>
          </div>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">
            <li>Authorization via Bearer JWT on every file request</li>
            <li>All file queries scoped to your user ID</li>
            <li>Binary signature, MIME and extension validation on upload</li>
            <li>Authentication and file rate limits enforced server-side</li>
            <li>Cloudinary rollback if metadata saving fails</li>
          </ul>
        </aside>
      </div>
    </>
  );
}
