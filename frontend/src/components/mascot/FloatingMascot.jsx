import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import mascotAvatar from '../../assets/mascot-avatar.jpg';

const DIALOGUES = [
  'Hehe! What do you want to hide today?',
  'Your files are safe here!',
  'Ready for another adventure?',
  'Keep your treasures protected!',
];

/**
 * Presentation-only floating mascot helper widget.
 * Never accesses, reads, or modifies any user files, auth, or API state.
 */
export default function FloatingMascot() {
  const [open, setOpen] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setMessageIndex((current) => (current + 1) % DIALOGUES.length);
    setOpen(true);
  };

  const handleNextLine = () => {
    setMessageIndex((current) => (current + 1) % DIALOGUES.length);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6"
    >
      {open && (
        <div
          role="dialog"
          aria-label="Captain companion message"
          className="animate-bubble-in relative w-64 rounded-xl border border-line-strong bg-surface p-3.5 shadow-elevated"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson-500" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Straw Hat Guard
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink">
                {DIALOGUES[messageIndex]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close message"
              className="rounded-md p-1 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2">
            <span className="text-[11px] text-ink-muted">
              {messageIndex + 1} / {DIALOGUES.length}
            </span>
            <button
              type="button"
              onClick={handleNextLine}
              className="text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
            >
              Another quote
            </button>
          </div>
          {/* Small speech-bubble tail */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-b border-r border-line-strong bg-surface"
          />
        </div>
      )}

      <button
        type="button"
        onClick={handleToggle}
        aria-label={open ? 'Hide Vaultly companion' : 'Talk to Vaultly companion'}
        aria-expanded={open}
        title="Vaultly companion"
        className="animate-mascot-float group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-surface shadow-elevated transition-all duration-200 hover:border-accent/60 hover:scale-105 active:scale-95"
      >
        {!avatarFailed ? (
          <img
            src={mascotAvatar}
            alt=""
            loading="lazy"
            onError={() => setAvatarFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-xs font-semibold tracking-tight text-ink">V</span>
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-crimson-500"
        />
      </button>
    </div>
  );
}
