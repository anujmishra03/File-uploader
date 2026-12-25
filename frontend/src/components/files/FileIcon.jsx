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
  if (format === 'pdf') {
    return {
      icon: FileText,
      bg: 'bg-rose-500/10',
      text: 'text-rose-600 dark:text-rose-400',
      badge: 'rose',
    };
  }
  if (['png', 'jpg', 'jpeg'].includes(format)) {
    return {
      icon: ImageIcon,
      bg: 'bg-accent/10',
      text: 'text-accent',
      badge: 'brand',
    };
  }
  return {
    icon: FileIconLucide,
    bg: 'bg-surface-subtle',
    text: 'text-ink-secondary',
    badge: 'neutral',
  };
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

  const boxSize = size === 'lg' ? 'h-14 w-14 rounded-xl' : 'h-9 w-9 rounded-lg';
  const iconSize = size === 'lg' ? 'h-6 w-6' : 'h-[17px] w-[17px]';

  if (showThumbnail && isImage && !imageFailed && file?.url) {
    return (
      <div className={`${boxSize} shrink-0 overflow-hidden border border-line bg-surface-subtle`}>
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
    <div className={`${boxSize} ${tone.bg} ${tone.text} flex shrink-0 items-center justify-center border border-transparent`}>
      <Icon className={iconSize} strokeWidth={1.85} />
    </div>
  );
}

export function FileTypeBadge({ file }) {
  const format = getFileFormat(file);
  const tone = formatTone(format);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${tone.bg} ${tone.text}`}>
      {format || 'FILE'}
    </span>
  );
}
