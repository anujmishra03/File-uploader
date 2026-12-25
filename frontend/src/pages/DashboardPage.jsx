import { Link } from 'react-router-dom';
import {
  UploadCloud,
  FolderOpen,
  Files,
  Clock3,
  ShieldCheck,
  ArrowRight,
  FileType2,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { TableSkeleton, StatSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import FileTable from '../components/files/FileTable';
import FileActionDialogs from '../components/files/FileActionDialogs';
import MascotBackdrop from '../components/mascot/MascotBackdrop';
import { useAuth } from '../context/AuthContext';
import { useFiles } from '../hooks/useFiles';
import { useFileActions } from '../hooks/useFileActions';
import { formatBytes } from '../utils/formatBytes';
import { MAX_FILE_SIZE } from '../constants/files';

export default function DashboardPage() {
  const { user } = useAuth();
  const { files, pagination, loading, error, fetchFiles } = useFiles({ limit: 5 });
  const actions = useFileActions({ onDeleted: () => fetchFiles() });

  const firstName = user?.name?.split(/\s+/)[0] || 'there';

  return (
    <>
      {/* Welcome Hero with atmospheric 3D anime pirate backdrop & editorial quote */}
      <section className="card-base relative mb-7 overflow-hidden">
        <MascotBackdrop variant="dashboard" />

        <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-7 sm:px-8 sm:py-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              <span className="h-px w-5 bg-crimson-500" />
              <span>Private Vault Overview</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[28px]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Here is a calm overview of your private file workspace. Everything
              stored here is scoped strictly to your account.
            </p>

            <figure className="mt-5 border-l-2 border-crimson-500/70 pl-3.5">
              <blockquote className="font-serif text-[13.5px] italic leading-relaxed text-ink-secondary">
                “I don't want to conquer anything. I just think the guy with the
                most freedom in this whole ocean is the Pirate King!”
              </blockquote>
              <figcaption className="mt-1 text-[11px] font-medium tracking-wide text-ink-muted">
                — Monkey D. Luffy
              </figcaption>
            </figure>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link to="/files">
              <Button variant="secondary">
                <FolderOpen className="h-4 w-4" />
                My Files
              </Button>
            </Link>
            <Link to="/upload">
              <Button>
                <UploadCloud className="h-4 w-4" />
                Upload a file
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* High-level overview — only uses data the API actually provides */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          <>
            <div className="stat-card animate-fade-in stagger-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-muted">Total uploaded files</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                  <Files className="h-4 w-4" strokeWidth={1.85} />
                </span>
              </div>
              <p className="mt-3 tabular-nums text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {error ? '—' : pagination.totalFiles}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Across your account</p>
            </div>

            <div className="stat-card animate-fade-in stagger-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-muted">Recent uploads</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Clock3 className="h-4 w-4" strokeWidth={1.85} />
                </span>
              </div>
              <p className="mt-3 tabular-nums text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {error ? '—' : files.length}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Newest files in this view</p>
            </div>

            <div className="stat-card animate-fade-in stagger-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-muted">Max file size</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.85} />
                </span>
              </div>
              <p className="mt-3 tabular-nums text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {formatBytes(MAX_FILE_SIZE)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Enforced per file</p>
            </div>

            <div className="stat-card animate-fade-in stagger-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-muted">Accepted formats</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-subtle text-ink-secondary">
                  <FileType2 className="h-4 w-4" strokeWidth={1.85} />
                </span>
              </div>
              <p className="mt-3 text-lg font-semibold tracking-tight text-ink">
                PNG · JPG · PDF
              </p>
              <p className="mt-1 text-xs text-ink-muted">Verified by file signature</p>
            </div>
          </>
        )}
      </div>

      {/* Recent uploads */}
      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-ink">
              Recent uploads
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Your five most recently added files
            </p>
          </div>
          <Link
            to="/files"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:text-accent-hover"
          >
            View all files
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => fetchFiles()} />
        ) : files.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No files yet"
            description="Upload your first PNG, JPG or PDF to see it here. Files are private to your account."
            action={
              <Link to="/upload">
                <Button>
                  <UploadCloud className="h-4 w-4" />
                  Upload your first file
                </Button>
              </Link>
            }
          />
        ) : (
          <FileTable
            files={files}
            onDetails={actions.setDetailsFile}
            onDownload={actions.handleDownload}
            onDelete={actions.requestDelete}
            busyId={actions.busyId}
          />
        )}
      </section>

      <FileActionDialogs actions={actions} />
    </>
  );
}
