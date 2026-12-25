import { Link } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Cloud, FileCheck2 } from 'lucide-react';
import Brand from '../Brand';

const highlights = [
  { icon: LockKeyhole, text: 'JWT-protected uploads and private per-user storage' },
  { icon: FileCheck2, text: 'Binary signature, extension and MIME validation' },
  { icon: Cloud, text: 'Cloudinary-backed delivery with one-click deletion' },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 px-12 py-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl"
        />
        <div className="relative">
          <Brand to="/" light />
        </div>

        <div className="relative max-w-md">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-300" />
            Secure file management
          </div>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            A calm, private home for your important files.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Upload with confidence, search and organize what you own, and control
            every download and deletion from one clean workspace.
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Protected by authentication, ownership checks and rate limiting.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col px-4 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Brand to="/" />
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          )}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
