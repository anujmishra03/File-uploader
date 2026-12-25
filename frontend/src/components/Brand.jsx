import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Brand({ to = '/', compact = false, light = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-lg border shadow-sm transition-transform duration-200 group-hover:scale-[1.03] ${
          light
            ? 'border-white/15 bg-white/10 text-white backdrop-blur-sm'
            : 'border-accent/20 bg-accent text-white'
        }`}
      >
        <ShieldCheck className="h-[17px] w-[17px]" strokeWidth={2.2} />
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-surface bg-crimson-500"
        />
      </span>
      {!compact && (
        <span
          className={`text-[15px] font-semibold tracking-tight ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          Vaultly
        </span>
      )}
    </Link>
  );
}
