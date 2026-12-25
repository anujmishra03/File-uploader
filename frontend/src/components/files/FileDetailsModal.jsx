import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FileIcon, { FileTypeBadge } from './FileIcon';
import { getFile } from '../../api/filesApi';
import { formatBytes } from '../../utils/formatBytes';
import { formatDate } from '../../utils/formatDate';

function DetailRow({ label, value, mono = false }) {
  return (
    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-xs font-medium text-ink-muted">{label}</span>
      <span
        className={`tabular-nums text-sm text-ink sm:text-right ${mono ? 'break-all font-mono text-xs text-ink-secondary' : 'break-all'}`}
        title={typeof value === 'string' ? value : undefined}
      >
        {value}
      </span>
    </div>
  );
}

export default function FileDetailsModal({ file, onClose, onDownload }) {
  const fileId = file?._id;
  const initialFileRef = useRef(file);
  initialFileRef.current = file;
  const [details, setDetails] = useState(file);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!fileId) return undefined;
    let active = true;
    setDetails(initialFileRef.current);
    setError(null);
    setLoading(true);

    getFile(fileId)
      .then((data) => {
        if (active && data?.file) setDetails(data.file);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load file details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fileId]);

  if (!file) return null;

  const current = details || file;

  return (
    <Modal
      open
      onClose={onClose}
      title="File details"
      description="Metadata stored for this upload"
      size="lg"
    >
      <div className="flex items-center gap-4 rounded-xl border border-line bg-surface-subtle p-4">
        <FileIcon file={current} showThumbnail size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">
            {current.originalName}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <FileTypeBadge file={current} />
            <span className="tabular-nums text-xs text-ink-muted">{formatBytes(current.size)}</span>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          {error} Showing details from the list instead.
        </p>
      )}

      <div className="mt-4 divide-y divide-line">
        <DetailRow label="File ID" value={current._id} mono />
        <DetailRow label="Format" value={current.format || '—'} />
        <DetailRow label="Resource type" value={current.resourceType || '—'} />
        <DetailRow label="Size" value={formatBytes(current.size)} />
        <DetailRow label="Uploaded" value={formatDate(current.createdAt, { includeTime: true })} />
        <DetailRow label="Last updated" value={formatDate(current.updatedAt, { includeTime: true })} />
        <DetailRow label="Cloudinary public ID" value={current.publicId || '—'} mono />
        <DetailRow label="Owner" value={current.owner || '—'} mono />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
        {current.url && (
          <a
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-subtle"
          >
            <ExternalLink className="h-4 w-4" />
            Open file URL
          </a>
        )}
        <Button onClick={() => onDownload(current)} disabled={loading}>
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>
    </Modal>
  );
}
