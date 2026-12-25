import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, Clock3 } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [retryAfterMinutes, setRetryAfterMinutes] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = 'Name is required.';
    if (!values.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_PATTERN.test(values.email.trim()))
      next.email = 'Enter a valid email address.';
    if (!values.password) next.password = 'Password is required.';
    else if (values.password.length < 6)
      next.password = 'Password must be at least 6 characters.';
    if (values.confirmPassword !== values.password)
      next.confirmPassword = 'Passwords do not match.';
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
      const data = await register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      toast.success(
        'Account created',
        data?.message || 'You can now sign in to your workspace.'
      );
      // Registration does not return a JWT; sign in as a separate request.
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (error) {
      const message = error.message || 'Unable to create your account.';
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
      title="Create your account"
      subtitle="Set up your private file vault in a few seconds."
      footer={
        <p className="text-center text-[13px] text-ink-secondary">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-accent transition-colors hover:text-accent-hover"
          >
            Sign in
          </Link>
        </p>
      }
    >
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
          label="Full name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          value={values.name}
          onChange={(event) =>
            setValues((current) => ({ ...current, name: event.target.value }))
          }
          error={errors.name}
          disabled={loading}
        />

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

        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={values.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
          error={errors.password}
          disabled={loading}
        />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          onChange={(event) =>
            setValues((current) => ({ ...current, confirmPassword: event.target.value }))
          }
          error={errors.confirmPassword}
          disabled={loading}
        />

        <button
          type="button"
          onClick={() => setShowPassword((current) => !current)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showPassword ? 'Hide passwords' : 'Show passwords'}
        </button>

        <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
