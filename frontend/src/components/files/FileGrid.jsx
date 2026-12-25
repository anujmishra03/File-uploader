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
            className="card-base group flex flex-col overflow-hidden transition-all hover:border-slate-300 hover:shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-4">
              <FileIcon file={file} showThumbnail size="lg" />
              <FileTypeBadge file={file} />
            </div>
            <div className="flex flex-1 flex-col px-4 py-3.5">
              <p className="truncate text-sm font-semibold text-slate-900" title={file.originalName}>
                {file.originalName}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatBytes(file.size)} · {formatDate(file.createdAt)}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onDetails(file)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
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
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(file)}
                    disabled={busy}
                    aria-label={`Delete ${file.originalName}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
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
