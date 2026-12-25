import { useRef, useState } from 'react';
import { UploadCloud, X, FileCheck2, AlertCircle } from 'lucide-react';
import FileIcon from './FileIcon';
import { formatBytes } from '../../utils/formatBytes';

const ACCEPT = '.png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf';

export default function UploadDropzone({
  selectedFile,
  validationError,
  onSelect,
  onClear,
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList) => {
    if (disabled) return;
    if (fileList && fileList.length > 0) {
      onSelect(fileList[0]);
    }
  };

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`relative flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center transition-all duration-200 ${
          dragging
            ? 'border-accent bg-accent/10'
            : 'border-line-strong bg-surface hover:border-accent/60 hover:bg-surface-subtle/50'
        } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
          disabled={disabled}
          className="sr-only"
          aria-label="Choose a file to upload"
        />

        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
          <UploadCloud className="h-5 w-5" strokeWidth={1.9} />
        </div>
        <p className="text-sm font-semibold text-ink">
          Drag and drop your file here
        </p>
        <p className="mt-1 text-sm text-ink-secondary">
          or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="font-semibold text-accent underline-offset-2 hover:text-accent-hover hover:underline"
          >
            browse files
          </button>
        </p>
        <p className="mt-4 text-xs text-ink-muted">
          PNG, JPG, JPEG or PDF · up to 5 MB · one file at a time
        </p>
      </div>

      {validationError && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {selectedFile && !validationError && (
        <div className="card-base animate-fade-in mt-4 flex items-center gap-3.5 p-3.5">
          <FileIcon
            file={{ originalName: selectedFile.name, format: selectedFile.name.split('.').pop() }}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">
              {selectedFile.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 tabular-nums text-xs text-ink-secondary">
              <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {formatBytes(selectedFile.size)} · Ready to upload
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label="Remove selected file"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
