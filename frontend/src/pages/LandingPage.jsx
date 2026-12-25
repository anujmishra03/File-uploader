import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  CloudUpload,
  Search,
  LockKeyhole,
  Gauge,
  FolderOpen,
  CheckCircle2,
} from 'lucide-react';
import Brand from '../components/Brand';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ThemeToggle from '../components/ui/ThemeToggle';
import MascotBackdrop from '../components/mascot/MascotBackdrop';

const features = [
  {
    icon: LockKeyhole,
    title: 'Private by ownership',
    description:
      'Every file is tied to your account. Listing, details, downloads and deletion are scoped to your authenticated user.',
  },
  {
    icon: FileCheck2,
    title: 'Signature-level validation',
    description:
      'Uploads are checked for binary file signatures, extension agreement and MIME consistency — not just filenames.',
  },
  {
    icon: CloudUpload,
    title: 'Cloudinary-backed storage',
    description:
      'Files are streamed to Cloudinary on upload and removed from cloud storage when you delete them.',
  },
  {
    icon: Search,
    title: 'Find files quickly',
    description:
      'Search by filename, filter by format, sort by date or size, and move through your library with pagination.',
  },
  {
    icon: Gauge,
    title: 'Rate-limited & bounded',
    description:
      'Authentication and file endpoints maintain independent per-operation quotas with a 5 MB per-file cap.',
  },
  {
    icon: FolderOpen,
    title: 'Clean file management',
    description:
      'Review file metadata, download to your device with your original filename, and delete with confirmation.',
  },
];

export default function LandingPage() {
  return (
    <div className="theme-transition min-h-screen bg-canvas text-ink">
      <header className="theme-transition sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Brand to="/" />
          <nav className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggle />
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              Sign in
            </Link>
            <Link to="/register">
              <Button size="sm">
                Get started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="animate-page-enter lg:col-span-6">
                <Badge tone="brand" className="mb-5 px-2.5 py-1">
                  <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                  JWT protected · Cloudinary storage
                </Badge>
                <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[50px]">
                  Your treasures, in a vault built for freedom.
                </h1>
                <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-secondary">
                  Vaultly is a focused file management workspace built on a secure
                  REST API. Upload documents and images, inspect their metadata, and
                  keep complete control over what stays in your account.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/register">
                    <Button size="lg">
                      Create your account
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button size="lg" variant="secondary">
                      Sign in
                    </Button>
                  </Link>
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    PNG, JPG, JPEG, PDF
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Up to 5 MB per file
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Private per-user access
                  </span>
                </div>
              </div>

              {/* Cinematic mascot showcase card */}
              <div className="animate-fade-in stagger-2 relative lg:col-span-6">
                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#090B10] p-7 text-white shadow-panel sm:p-9">
                  <MascotBackdrop variant="auth" />
                  <div className="relative z-10 flex min-h-[340px] flex-col justify-between sm:min-h-[380px]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-crimson-500" />
                        Vaultly Edition
                      </span>
                      <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[10.5px] font-medium text-slate-300 backdrop-blur-sm">
                        Encrypted in transit
                      </span>
                    </div>

                    <div className="max-w-sm">
                      <blockquote className="font-serif text-[19px] italic leading-relaxed text-white/95 sm:text-[21px]">
                        “I don't want to conquer anything. I just think the guy with
                        the most freedom in this whole ocean is the Pirate King!”
                      </blockquote>
                      <p className="mt-2.5 text-xs font-medium tracking-wide text-slate-400">
                        — Monkey D. Luffy
                      </p>
                      <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-white/10 pt-4">
                        {[
                          { label: 'Max file', value: '5 MB' },
                          { label: 'Formats', value: '4 types' },
                          { label: 'Access', value: 'Private' },
                        ].map((stat) => (
                          <div key={stat.label}>
                            <p className="text-[10.5px] uppercase tracking-wider text-slate-400">
                              {stat.label}
                            </p>
                            <p className="mt-0.5 tabular-nums text-sm font-semibold text-white">
                              {stat.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                <span className="h-px w-5 bg-crimson-500" />
                <span>Built for reliability</span>
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-ink">
                Everything you need, nothing you don't.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                A straightforward set of capabilities backed by real server-side
                guarantees — no placeholders, no simulated actions.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="card-base p-6 transition-all duration-200 hover:border-line-strong hover:shadow-elevated"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-secondary">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-line bg-surface py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                Ready to organize your files?
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Create an account and start uploading in seconds.
              </p>
            </div>
            <Link to="/register">
              <Button size="lg">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-ink-muted sm:flex-row sm:px-8">
          <Brand to="/" compact />
          <p>Secure file upload & management workspace</p>
        </div>
      </footer>
    </div>
  );
}
