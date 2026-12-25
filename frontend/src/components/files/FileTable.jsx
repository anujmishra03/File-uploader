import { Download, Info, Trash2 } from 'lucide-react';
import FileIcon, { FileTypeBadge, getFileFormat } from './FileIcon';
import { formatBytes } from '../../utils/formatBytes';
import { formatDate } from '../../utils/formatDate';

export default function FileTable({
  files,
  onDetails,
  onDownload,
  onDelete,
  busyId,
  embedded = false,
}) {
  return (
    <div className={embedded ? 'overflow-hidden' : 'card-base overflow-hidden'}>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3.5">Name</th>
              <th className="hidden px-4 py-3.5 sm:table-cell">Format</th>
              <th className="hidden px-4 py-3.5 md:table-cell">Size</th>
              <th className="hidden px-4 py-3.5 md:table-cell">Uploaded</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {files.map((file) => {
              const format = getFileFormat(file);
              const busy = busyId === file._id;
              return (
                <tr
                  key={file._id}
                  className="group transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <FileIcon file={file} showThumbnail />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {file.originalName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 sm:hidden">
                          {format?.toUpperCase() || 'FILE'} · {formatBytes(file.size)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3.5 sm:table-cell">
                    <FileTypeBadge file={file} />
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3.5 text-sm text-slate-600 md:table-cell">
                    {formatBytes(file.size)}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3.5 text-sm text-slate-500 md:table-cell">
                    {formatDate(file.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onDetails(file)}
                        title="File details"
                        aria-label={`Details for ${file.originalName}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(file)}
                        disabled={busy}
                        title="Download"
                        aria-label={`Download ${file.originalName}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(file)}
                        disabled={busy}
                        title="Delete"
                        aria-label={`Delete ${file.originalName}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
