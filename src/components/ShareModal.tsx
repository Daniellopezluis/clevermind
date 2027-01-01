import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, Instagram, X } from 'lucide-react';
import { buildShareText } from '../engine/daily';
import { renderStoryCardBlob } from '../engine/shareCard';
import type { GuessEntry } from '../engine/types';
import type { Locale, Translations } from '../i18n/translations';

interface ShareModalProps {
  open: boolean;
  locale: Locale;
  puzzleNumber: number;
  positions: number;
  maxAttempts: number;
  history: GuessEntry[];
  won: boolean;
  t: Translations;
  onTrackShare: (channel: 'copy' | 'x' | 'instagram') => void;
  onClose: () => void;
}

export function ShareModal({
  open,
  locale,
  puzzleNumber,
  positions,
  maxAttempts,
  history,
  won,
  t,
  onTrackShare,
  onClose,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [igFeedback, setIgFeedback] = useState<string | null>(null);
  const [generatingIg, setGeneratingIg] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      setIgFeedback(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const shareText = buildShareText({
    locale,
    puzzleNumber,
    positions,
    maxAttempts,
    history,
    won,
  });

  const copyText = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      onTrackShare('copy');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const shareOnX = () => {
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onTrackShare('x');
  };

  const shareOnInstagram = async () => {
    if (generatingIg) return;
    setGeneratingIg(true);
    try {
      const blob = await renderStoryCardBlob({
        locale,
        puzzleNumber,
        positions,
        maxAttempts,
        history,
        won,
      });
      if (!blob) return;

      const filename = `clevermind-daily-${puzzleNumber}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      // On iOS/Android, open the native Share Sheet with the Story card image
      if (
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: `Clevermind #${puzzleNumber}`,
        });
        onTrackShare('instagram');
      } else {
        // On desktop, download the 9:16 Story PNG cleanly
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(objectUrl);
        setIgFeedback(t.share.igSaved);
        onTrackShare('instagram');
        window.setTimeout(() => setIgFeedback(null), 2600);
      }
    } catch {
      // User cancelled native share sheet or browser blocked
    } finally {
      setGeneratingIg(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E140D]/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-sm rounded-2xl p-5 sm:p-6 flex flex-col gap-4 text-sm text-[#3D2E23]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="share-modal-title"
                className="font-display text-xl font-semibold text-[#2A1F17]"
              >
                {t.share.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.share.closeAria}
                className="-mr-1.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Spoiler-free grid preview */}
            <pre className="rounded-xl bg-[#3D2618] text-[#F4EDE0] px-4 py-3.5 text-center font-mono text-xs leading-relaxed whitespace-pre-wrap select-all shadow-inner">
              {shareText}
            </pre>

            {/* Share actions */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={copyText}
                className="brass-button w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
              >
                {copied ? (
                  <Check className="w-4 h-4 stroke-[2.4]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? t.outcome.copiedResult : t.share.copyText}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={shareOnInstagram}
                  disabled={generatingIg}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold bg-[#523624] text-[#F4EDE0] hover:bg-[#644430] disabled:opacity-60 transition-colors cursor-pointer touch-manipulation"
                >
                  {igFeedback ? (
                    <Download className="w-4 h-4" />
                  ) : (
                    <Instagram className="w-4 h-4" />
                  )}
                  <span>{igFeedback ?? t.share.instagram}</span>
                </button>

                <button
                  type="button"
                  onClick={shareOnX}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold bg-[#2A1F17] text-[#F4EDE0] hover:bg-[#3B2D22] transition-colors cursor-pointer touch-manipulation"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>{t.share.x}</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-[#665445] text-center">
              {t.share.igHint}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
