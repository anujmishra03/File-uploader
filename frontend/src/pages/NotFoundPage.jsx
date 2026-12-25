import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/ui/Button';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="theme-transition relative flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-ink">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted shadow-card">
        <Compass className="h-7 w-7" strokeWidth={1.75} />
      </div>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
        404 · Page not found
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-ink">
        We couldn't find that page
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-secondary">
        The link may be broken or the page may have moved.
      </p>
      <Link to={isAuthenticated ? '/dashboard' : '/'} className="mt-7">
        <Button size="lg">
          {isAuthenticated ? 'Back to dashboard' : 'Back to home'}
        </Button>
      </Link>
    </div>
  );
}
