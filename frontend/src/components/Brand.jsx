import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Brand({ to = '/', compact = false, light = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition-transform group-hover:scale-[1.03]">
        <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span
          className={`text-[17px] font-semibold tracking-tight ${
            light ? 'text-white' : 'text-slate-900'
          }`}
        >
          Vaultly
        </span>
      )}
    </Link>
  );
}
