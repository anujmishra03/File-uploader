import { Download, Info, Trash2 } from 'lucide-react';
import FileIcon, { FileTypeBadge } from './FileIcon';
import { formatBytes } from '../../utils/formatBytes';
import { formatDate } from '../../utils/formatDate';

export default function FileGrid({ files, onDetails, onDownload, onDelete, busyId }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {files.map((file) => {
        const busy = busyId === file._id;
        return (
          <div
            key={file._id}
            className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-200 hover:border-line-strong hover:shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-line bg-surface-subtle/60 px-4 py-4">
              <FileIcon file={file} showThumbnail size="lg" />
              <FileTypeBadge file={file} />
            </div>
            <div className="flex flex-1 flex-col px-4 py-3.5">
              <p className="truncate text-sm font-semibold text-ink" title={file.originalName}>
                {file.originalName}
              </p>
              <p className="mt-1 tabular-nums text-xs text-ink-muted">
                {formatBytes(file.size)} · {formatDate(file.createdAt)}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => onDetails(file)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
                >
                  <Info className="h-3.5 w-3.5" />
                  Details
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onDownload(file)}
                    disabled={busy}
                    aria-label={`Download ${file.originalName}`}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-accent/10 hover:text-accent disabled:opacity-40"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(file)}
                    disabled={busy}
                    aria-label={`Delete ${file.originalName}`}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
