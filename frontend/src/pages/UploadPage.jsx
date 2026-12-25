import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Clock3,
  RefreshCw,
  Loader2,
  FolderOpen,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import UploadDropzone from '../components/files/UploadDropzone';
import FileIcon, { FileTypeBadge } from '../components/files/FileIcon';
import { uploadFile } from '../api/filesApi';
import { validateSelectedFile } from '../utils/validateFile';
import { formatBytes } from '../utils/formatBytes';
import { formatDate } from '../utils/formatDate';
import { useToast } from '../context/ToastContext';

export default function UploadPage() {
  const toast = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | uploading | processing
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [retryAfterText, setRetryAfterText] = useState('');
  const [uploaded, setUploaded] = useState(null);

  const isBusy = phase !== 'idle';

  const formatRetryAfter = (seconds) => {
    if (!seconds || seconds <= 0) return '';
    if (seconds >= 3600) {
      const hours = Math.ceil(seconds / 3600);
      return `about ${hours} hour${hours === 1 ? '' : 's'}`;
    }
    const minutes = Math.max(1, Math.ceil(seconds / 60));
    return `about ${minutes} minute${minutes === 1 ? '' : 's'}`;
  };

  const handleSelect = (file) => {
    setUploaded(null);
    setUploadError('');
    setIsRateLimited(false);
    setRetryAfterText('');
    const error = validateSelectedFile(file);
    if (error) {
      setSelectedFile(null);
      setValidationError(error);
      return;
    }
    setValidationError('');
    setSelectedFile(file);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setValidationError('');
    setUploadError('');
    setIsRateLimited(false);
    setRetryAfterText('');
  };

  const handleUpload = async () => {
    if (!selectedFile || isBusy) return;
    setUploadError('');
    setIsRateLimited(false);
    setRetryAfterText('');
    setProgress(0);
    setPhase('uploading');

    try {
      const data = await uploadFile(selectedFile, (percent) => {
        setProgress(percent);
        // Progress only covers the browser -> API transfer. Cloudinary processing
        // happens after the request body has been sent, so switch to an
        // indeterminate state instead of showing a misleading stuck 100%.
        if (percent >= 100) setPhase('processing');
      });

      setUploaded(data?.file || null);
      setSelectedFile(null);
      toast.success(
        'Upload complete',
        data?.message || `${selectedFile.name} is saved to your account.`
      );
    } catch (error) {
      const message = error.message || 'Upload failed. Please try again.';
      setUploadError(message);
      if (error.status === 429) {
        const waitText = formatRetryAfter(error.retryAfter);
        setIsRateLimited(true);
        setRetryAfterText(waitText);
        toast.error(
          'Upload limit reached',
          waitText ? `${message} Try again in ${waitText}.` : message
        );
      } else {
        toast.error('Upload failed', message);
      }
    } finally {
      setPhase('idle');
      setProgress(0);
    }
  };

  return (
    <>
      <PageHeader
        title="Upload a file"
        description="Files are validated by signature and stored privately in your account."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UploadDropzone
            selectedFile={selectedFile}
            validationError={validationError}
            onSelect={handleSelect}
            onClear={handleClear}
            disabled={isBusy}
          />

          {isBusy && (
            <div className="card-base animate-fade-in mt-4 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  <span>
                    {phase === 'uploading'
                      ? 'Uploading to server...'
                      : 'Processing and saving securely...'}
                  </span>
                </div>
                {phase === 'uploading' && (
                  <span className="tabular-nums text-xs font-medium text-ink-muted">
                    {progress}%
                  </span>
                )}
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                {phase === 'uploading' ? (
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                ) : (
                  <div className="h-full w-1/3 animate-pulse rounded-full bg-accent" />
                )}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {phase === 'processing'
                  ? 'Validating file content and uploading to Cloudinary. This may take a moment.'
                  : 'Please keep this tab open until the upload finishes.'}
              </p>
            </div>
          )}

          {uploadError &&
            (isRateLimited ? (
              <div
                role="alert"
                className="animate-fade-in mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
              >
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-medium">Upload limit reached</p>
                  <p className="mt-0.5">{uploadError}</p>
                  <p className="mt-1 text-xs opacity-85">
                    {retryAfterText
                      ? `Your upload quota resets in ${retryAfterText}. Listing, viewing, and downloading files remain available.`
                      : 'Listing, viewing, and downloading files remain available while you wait for your quota to reset.'}
                  </p>
                </div>
              </div>
            ) : (
              <div
                role="alert"
                className="animate-fade-in mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Upload failed</p>
                  <p className="mt-0.5">{uploadError}</p>
                </div>
              </div>
            ))}

          {uploaded && (
            <div className="card-base animate-fade-in mt-4 border-emerald-500/30 bg-emerald-500/5 p-5">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    File uploaded successfully
                  </p>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    {uploaded.originalName} is now available in My Files.
                  </p>
                  <div className="mt-4 flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
                    <FileIcon file={uploaded} showThumbnail />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {uploaded.originalName}
                      </p>
                      <p className="mt-0.5 tabular-nums text-xs text-ink-muted">
                        {formatBytes(uploaded.size)} · Uploaded{' '}
                        {formatDate(uploaded.createdAt)}
                      </p>
                    </div>
                    <FileTypeBadge file={uploaded} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link to="/files">
                      <Button size="sm">
                        <FolderOpen className="h-3.5 w-3.5" />
                        Go to My Files
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Button size="sm" variant="secondary" onClick={() => setUploaded(null)}>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Upload another
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <Button
              size="lg"
              onClick={handleUpload}
              loading={isBusy}
              disabled={!selectedFile || Boolean(validationError)}
            >
              {isBusy ? 'Uploading...' : 'Upload file'}
            </Button>
          </div>
        </div>

        {/* Side info */}
        <aside className="space-y-4">
          <div className="card-base p-5">
            <h2 className="text-sm font-semibold text-ink">Upload guidelines</h2>
            <ul className="mt-4 space-y-3 text-[13px] text-ink-secondary">
              <li className="flex items-start justify-between gap-3">
                <span>Allowed formats</span>
                <span className="font-medium text-ink">PNG, JPG, JPEG, PDF</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span>Maximum size</span>
                <span className="tabular-nums font-medium text-ink">5 MB</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span>Files per upload</span>
                <span className="tabular-nums font-medium text-ink">1</span>
              </li>
            </ul>
            <div className="mt-4 border-t border-line pt-4">
              <Badge tone="brand">Server-side signature check</Badge>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                The API inspects the actual file bytes and verifies that the
                extension and MIME type match the detected format. Renamed or
                spoofed files are rejected.
              </p>
            </div>
          </div>

          <div className="card-base p-5">
            <h2 className="text-sm font-semibold text-ink">Good to know</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Uploads are limited to 100 per 24 hours per account, separate from
              listing and downloads. Avoid re-submitting the same upload while it is
              still processing.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
