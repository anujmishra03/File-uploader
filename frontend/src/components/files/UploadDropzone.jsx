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
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragging
            ? 'border-brand-500 bg-brand-50/60'
            : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50/60'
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

        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <UploadCloud className="h-6 w-6" strokeWidth={1.9} />
        </div>
        <p className="text-sm font-semibold text-slate-900">
          Drag and drop your file here
        </p>
        <p className="mt-1 text-sm text-slate-500">
          or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="font-semibold text-brand-600 underline-offset-2 hover:text-brand-700 hover:underline"
          >
            browse files
          </button>
        </p>
        <p className="mt-4 text-xs text-slate-400">
          PNG, JPG, JPEG or PDF · up to 5 MB · one file at a time
        </p>
      </div>

      {validationError && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {selectedFile && !validationError && (
        <div className="card-base mt-4 flex items-center gap-3.5 p-3.5">
          <FileIcon
            file={{ originalName: selectedFile.name, format: selectedFile.name.split('.').pop() }}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {selectedFile.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <FileCheck2 className="h-3.5 w-3.5 text-emerald-600" />
              {formatBytes(selectedFile.size)} · Ready to upload
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label="Remove selected file"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
