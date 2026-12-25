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
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { TableSkeleton, StatSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import FileTable from '../components/files/FileTable';
import FileActionDialogs from '../components/files/FileActionDialogs';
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
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here is an overview of your private file workspace."
        actions={
          <Link to="/upload">
            <Button>
              <UploadCloud className="h-4 w-4" />
              Upload a file
            </Button>
          </Link>
        }
      />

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
            <div className="card-base p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Total uploaded files</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Files className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                {error ? '—' : pagination.totalFiles}
              </p>
              <p className="mt-1 text-xs text-slate-400">Across your account</p>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Recent uploads</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Clock3 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                {error ? '—' : files.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">Newest files in this view</p>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Max file size</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                {formatBytes(MAX_FILE_SIZE)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Enforced per file</p>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Accepted formats</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <FileType2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-lg font-semibold tracking-tight text-slate-900">
                PNG · JPG · PDF
              </p>
              <p className="mt-1 text-xs text-slate-400">Verified by file signature</p>
            </div>
          </>
        )}
      </div>

      {/* Recent uploads */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent uploads</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Your five most recently added files
            </p>
          </div>
          <Link
            to="/files"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all files
            <ArrowRight className="h-4 w-4" />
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
