import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-card">
        <Compass className="h-7 w-7" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-brand-600">
        404 · Page not found
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
        We couldn't find that page
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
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
