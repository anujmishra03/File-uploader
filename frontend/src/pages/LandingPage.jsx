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
      'Authentication and file endpoints are rate limited, with a 5 MB per-file cap to keep the service reliable.',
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
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Brand to="/" />
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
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
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Badge tone="brand" className="mb-5 px-3 py-1">
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                JWT protected · Cloudinary storage
              </Badge>
              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                Your files, in a space that belongs to you.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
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
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  PNG, JPG, JPEG, PDF
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Up to 5 MB per file
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Private per-user access
                </span>
              </div>
            </div>

            {/* Static decorative product preview — not live data */}
            <div className="relative">
              <div className="card-base overflow-hidden shadow-elevated">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      Workspace preview
                    </span>
                  </div>
                  <Badge tone="green">Encrypted in transit</Badge>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        My Files
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Search, filter and manage your uploads
                      </p>
                    </div>
                    <span className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white">
                      + Upload
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {[
                      { label: 'Total files', value: '—' },
                      { label: 'Recent uploads', value: '—' },
                      { label: 'Max per file', value: '5 MB' },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                        <p className="text-[11px] font-medium text-slate-500">{stat.label}</p>
                        <p className="mt-1.5 text-lg font-semibold text-slate-900">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-5 py-8 text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <CloudUpload className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-slate-800">
                      Your uploaded files live here
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Sign in to view your private library
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-slate-100 bg-slate-50/70 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Built for reliability
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                Everything you need, nothing you don't.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                A straightforward set of capabilities backed by real server-side
                guarantees — no placeholders, no simulated actions.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="card-base p-6 transition-shadow hover:shadow-elevated">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-100 bg-white py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Ready to organize your files?
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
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

      <footer className="border-t border-slate-100 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-8">
          <Brand to="/" compact />
          <p>Secure file upload & management workspace</p>
        </div>
      </footer>
    </div>
  );
}
