import { useEffect, useState } from 'react';
import { FileText, File as FileIconLucide, Image as ImageIcon } from 'lucide-react';

export function getFileFormat(file) {
  if (file?.format) return String(file.format).toLowerCase();
  const ext = file?.originalName?.includes('.')
    ? file.originalName.split('.').pop().toLowerCase()
    : '';
  return ext;
}

export function formatTone(format) {
  if (format === 'pdf') return { icon: FileText, bg: 'bg-rose-50', text: 'text-rose-600', badge: 'rose' };
  if (['png', 'jpg', 'jpeg'].includes(format)) {
    return { icon: ImageIcon, bg: 'bg-brand-50', text: 'text-brand-600', badge: 'brand' };
  }
  return { icon: FileIconLucide, bg: 'bg-slate-100', text: 'text-slate-600', badge: 'neutral' };
}

export default function FileIcon({ file, showThumbnail = false, size = 'md' }) {
  const format = getFileFormat(file);
  const tone = formatTone(format);
  const Icon = tone.icon;
  const [imageFailed, setImageFailed] = useState(false);
  const isImage = ['png', 'jpg', 'jpeg'].includes(format);

  useEffect(() => {
    setImageFailed(false);
  }, [file?.url]);

  const boxSize = size === 'lg' ? 'h-14 w-14 rounded-xl' : 'h-10 w-10 rounded-lg';
  const iconSize = size === 'lg' ? 'h-6 w-6' : 'h-[18px] w-[18px]';

  if (showThumbnail && isImage && !imageFailed && file?.url) {
    return (
      <div className={`${boxSize} shrink-0 overflow-hidden border border-slate-200 bg-slate-50`}>
        <img
          src={file.url}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`${boxSize} ${tone.bg} ${tone.text} flex shrink-0 items-center justify-center`}>
      <Icon className={iconSize} strokeWidth={1.9} />
    </div>
  );
}

export function FileTypeBadge({ file }) {
  const format = getFileFormat(file);
  const tone = formatTone(format);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-0.5 text-[11px] font-semibold uppercase ${tone.bg} ${tone.text}`}>
      {format || 'FILE'}
    </span>
  );
}

