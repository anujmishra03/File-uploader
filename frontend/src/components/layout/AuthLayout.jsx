import { Link } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Cloud, FileCheck2 } from 'lucide-react';
import Brand from '../Brand';
import ThemeToggle from '../ui/ThemeToggle';
import MascotBackdrop from '../mascot/MascotBackdrop';

const highlights = [
  { icon: LockKeyhole, text: 'JWT-protected uploads and private per-user storage' },
  { icon: FileCheck2, text: 'Binary signature, extension and MIME validation' },
  { icon: Cloud, text: 'Cloudinary-backed delivery with one-click deletion' },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="theme-transition min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-12">
      {/* Cinematic anime split panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-[#090B10] px-11 py-10 text-white lg:col-span-6 lg:flex xl:px-14">
        <MascotBackdrop variant="auth" />

        <div className="relative z-10 flex items-center justify-between">
          <Brand to="/" light />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
            Private Vault
          </span>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="h-px w-6 bg-crimson-500" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
              Freedom with security
            </span>
          </div>
          <blockquote className="font-serif text-[22px] italic leading-relaxed text-white/95 xl:text-[24px]">
            “I don't want to conquer anything. I just think the guy with the most
            freedom in this whole ocean is the Pirate King!”
          </blockquote>
          <p className="mt-3 text-xs font-medium tracking-wide text-slate-400">
            — Monkey D. Luffy
          </p>

          <ul className="mt-9 space-y-3 border-t border-white/10 pt-6">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[13px] text-slate-300">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-indigo-300">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Protected by JWT authentication, ownership checks and rate limiting.
        </p>
      </div>

      {/* Compact form panel */}
      <div className="theme-transition flex min-h-screen flex-col bg-surface px-5 py-6 sm:px-10 lg:col-span-6 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Brand to="/" />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link
              to="/"
              className="text-[13px] font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="animate-page-enter mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>
          )}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
