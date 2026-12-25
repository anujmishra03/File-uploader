import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, Clock3, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login, sessionExpired: authSessionExpired } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [retryAfterMinutes, setRetryAfterMinutes] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  const sessionExpired = Boolean(location.state?.sessionExpired || authSessionExpired);
  const wasRegistered = location.state?.registered;
  const rawFrom = location.state?.from;
  const redirectTo =
    typeof rawFrom === 'string' &&
    rawFrom.startsWith('/') &&
    !rawFrom.startsWith('//') &&
    rawFrom !== '/login' &&
    rawFrom !== '/register'
      ? rawFrom
      : '/dashboard';

  const validate = () => {
    const next = {};
    if (!values.email.trim()) next.email = 'Email is required.';
    if (!values.password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Synchronous guard prevents rapid double-click / double-Enter before re-render.
    if (submittingRef.current || loading) return;

    setFormError('');
    setIsRateLimited(false);
    setRetryAfterMinutes(null);
    if (!validate()) return;

    submittingRef.current = true;
    setLoading(true);
    try {
      const data = await login(values);
      toast.success('Welcome back', `Signed in as ${data.user?.name || data.user?.email}.`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error.message || 'Unable to sign in. Please try again.';
      setFormError(message);
      if (error.status === 429) {
        setIsRateLimited(true);
        if (error.retryAfter) {
          setRetryAfterMinutes(Math.max(1, Math.ceil(error.retryAfter / 60)));
        }
        toast.error('Too many attempts', message);
      }
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to Vaultly"
      subtitle="Enter your credentials to access your private file workspace."
      footer={
        <p className="text-center text-[13px] text-ink-secondary">
          New here?{' '}
          <Link
            to="/register"
            className="font-semibold text-accent transition-colors hover:text-accent-hover"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {sessionExpired && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-sm text-amber-800 dark:text-amber-200">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>Your session has expired or is no longer valid. Please sign in again.</span>
        </div>
      )}

      {wasRegistered && !formError && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>Account created. Sign in to open your workspace.</span>
        </div>
      )}

      {formError &&
        (isRateLimited ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-sm text-amber-800 dark:text-amber-200"
          >
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Rate limit reached</p>
              <p className="mt-0.5">{formError}</p>
              <p className="mt-1 text-xs opacity-85">
                Avoid retrying repeatedly
                {retryAfterMinutes
                  ? ` and wait about ${retryAfterMinutes} minute${retryAfterMinutes === 1 ? '' : 's'} before trying again.`
                  : ' until the rate-limit window resets.'}
              </p>
            </div>
          </div>
        ) : (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        ))}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(event) =>
            setValues((current) => ({ ...current, email: event.target.value }))
          }
          error={errors.email}
          disabled={loading}
        />

        <div>
          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={(event) =>
              setValues((current) => ({ ...current, password: event.target.value }))
            }
            error={errors.password}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPassword ? 'Hide password' : 'Show password'}
          </button>
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  );
}
