import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Shuffle, X } from 'lucide-react';
import { tactileAudio } from '../audio/tactileAudio';
import { buildChallengeUrl, encodeChallenge } from '../engine/challenge';
import { getPalette } from '../engine/colors';
import { generateSecretCode } from '../engine/evaluator';
import type { PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import { Peg } from './Peg';

interface ChallengeModalProps {
  open: boolean;
  t: Translations;
  onTrackCreate: (colorCount: number) => void;
  onClose: () => void;
}

const POSITIONS = 5;
const MAX_ATTEMPTS = 12;

export function ChallengeModal({
  open,
  t,
  onTrackCreate,
  onClose,
}: ChallengeModalProps) {
  const [colorCount, setColorCount] = useState<number>(5);
  const [code, setCode] = useState<Array<PegColorId | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const palette = useMemo(() => getPalette(colorCount), [colorCount]);

  useEffect(() => {
    if (!open) {
      setCopied(false);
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

  const handleColorCountChange = (nextCount: number) => {
    setColorCount(nextCount);
    const validIds = new Set(getPalette(nextCount).map((c) => c.id));
    setCode((prev) => prev.map((c) => (c && validIds.has(c) ? c : null)));
    setCopied(false);
  };

  const handlePickColor = (colorId: PegColorId) => {
    setCopied(false);
    setCode((prev) => {
      const next = [...prev];
      const target =
        next[selectedSlot] === null
          ? selectedSlot
          : next.findIndex((c) => c === null);
      const idx = target === -1 ? selectedSlot : target;
      next[idx] = colorId;
      const nextEmpty = next.findIndex((c, i) => i > idx && c === null);
      const fallbackEmpty = next.findIndex((c) => c === null);
      setSelectedSlot(
        nextEmpty !== -1 ? nextEmpty : fallbackEmpty !== -1 ? fallbackEmpty : (idx + 1) % POSITIONS
      );
      tactileAudio.playPegPlace(palette.findIndex((p) => p.id === colorId));
      return next;
    });
  };

  const handleSlotClick = (slotIdx: number) => {
    setCopied(false);
    setCode((prev) => {
      if (prev[slotIdx] !== null) {
        const next = [...prev];
        next[slotIdx] = null;
        setSelectedSlot(slotIdx);
        tactileAudio.playPegRemove();
        return next;
      }
      setSelectedSlot(slotIdx);
      return prev;
    });
  };

  const handleRandomize = () => {
    const generated = generateSecretCode({
      positions: POSITIONS,
      colorCount,
      maxAttempts: MAX_ATTEMPTS,
      allowDuplicates: true,
    });
    setCode(generated);
    setSelectedSlot(0);
    setCopied(false);
    tactileAudio.playNewBoard();
  };

  const isComplete = code.every((c) => c !== null);

  const handleCopyLink = async () => {
    if (!isComplete) return;
    const token = encodeChallenge({
      positions: POSITIONS,
      colorCount,
      maxAttempts: MAX_ATTEMPTS,
      secret: code as PegColorId[],
    });
    const url = buildChallengeUrl(token);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      onTrackCreate(colorCount);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore clipboard failures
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
          aria-labelledby="challenge-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-md rounded-2xl p-5 sm:p-6 flex flex-col gap-4 text-sm text-[#3D2E23]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="challenge-modal-title"
                  className="font-display text-xl font-semibold text-[#2A1F17] leading-tight"
                >
                  {t.challenge.modalTitle}
                </h2>
                <p className="text-xs text-[#665445] mt-0.5">
                  {t.challenge.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.challenge.closeAria}
                className="-mr-1.5 -mt-0.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Color pool selector */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#3D2E23]">
                {t.challenge.colorPool}
              </span>
              <div className="inline-flex rounded-xl bg-[#E5DAC8] p-1 gap-0.5">
                {[4, 5, 6, 7, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleColorCountChange(n)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs tabular-nums font-semibold transition-colors cursor-pointer touch-manipulation ${
                      colorCount === n
                        ? 'bg-[#523624] text-[#F4EDE0]'
                        : 'text-[#3D2E23] hover:text-[#2A1F17]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Mini walnut secret code bar */}
            <div className="walnut-board rounded-2xl p-3 flex items-center justify-between gap-2">
              {code.map((colorId, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSlotClick(idx)}
                  className={`peg-socket w-11 h-11 rounded-full flex items-center justify-center transition-shadow cursor-pointer touch-manipulation ${
                    idx === selectedSlot ? 'peg-socket-next' : ''
                  }`}
                  aria-label={`Secret slot ${idx + 1}`}
                >
                  {colorId && (
                    <Peg
                      key={`${idx}-${colorId}`}
                      colorId={colorId}
                      size="md"
                      animateIn
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Ceramic color picker */}
            <div className="grid grid-cols-4 gap-2">
              {palette.map((color) => {
                const name = t.colors[color.id];
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => handlePickColor(color.id)}
                    className="group flex flex-col items-center gap-1 py-2 px-1 rounded-xl bg-[#E9DFCE]/85 hover:bg-[#E1D4BE] active:scale-[0.97] transition-all cursor-pointer touch-manipulation"
                  >
                    <Peg colorId={color.id} size="sm" label={name} interactive />
                    <span className="text-[11px] font-medium text-[#3A2B20] leading-none">
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[#E5DAC8] text-[#3D2E23] hover:bg-[#DBD0BC] transition-colors cursor-pointer touch-manipulation"
              >
                <Shuffle className="w-4 h-4" />
                <span>{t.challenge.random}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!isComplete}
                className="brass-button flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
              >
                {copied ? (
                  <Check className="w-4 h-4 stroke-[2.4]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? t.challenge.copied : t.challenge.copyLink}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
