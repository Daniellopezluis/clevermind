import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { GameConfig } from '../engine/types';
import type { Translations } from '../i18n/translations';

interface CustomBoardModalProps {
  open: boolean;
  currentConfig: GameConfig;
  t: Translations;
  onApply: (config: GameConfig) => void;
  onClose: () => void;
}

export function CustomBoardModal({
  open,
  currentConfig,
  t,
  onApply,
  onClose,
}: CustomBoardModalProps) {
  const [positions, setPositions] = useState(currentConfig.positions);
  const [colorCount, setColorCount] = useState(currentConfig.colorCount);
  const [maxAttempts, setMaxAttempts] = useState(currentConfig.maxAttempts);
  const [allowDuplicates, setAllowDuplicates] = useState(currentConfig.allowDuplicates);

  useEffect(() => {
    if (!open) return;
    setPositions(currentConfig.positions);
    setColorCount(currentConfig.colorCount);
    setMaxAttempts(currentConfig.maxAttempts);
    setAllowDuplicates(currentConfig.allowDuplicates);
  }, [open, currentConfig]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const duplicatesForced = positions > colorCount;
  const effectiveDuplicates = duplicatesForced ? true : allowDuplicates;

  const handleApply = () => {
    onApply({
      positions,
      colorCount,
      maxAttempts,
      allowDuplicates: effectiveDuplicates,
      levelId: undefined,
    });
    onClose();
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
          aria-labelledby="custom-board-modal-title"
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
                id="custom-board-modal-title"
                className="font-display text-xl font-semibold text-[#2A1F17]"
              >
                {t.custom.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.custom.close}
                className="-mr-1.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3.5 text-sm">
              <label className="flex items-center justify-between gap-3">
                <span className="text-[#3D2E23] font-medium">{t.custom.codeLength}</span>
                <div className="flex items-center gap-1.5">
                  {[4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPositions(n)}
                      className={`px-3 py-1 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer touch-manipulation ${
                        positions === n
                          ? 'bg-[#523624] text-[#F4EDE0]'
                          : 'bg-[#E5DAC8] text-[#3D2E23] hover:bg-[#DBD0BC]'
                      }`}
                    >
                      {t.custom.holes(n)}
                    </button>
                  ))}
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#3D2E23] font-medium">{t.custom.colorsInTray}</span>
                  <span className="font-mono text-xs tabular-nums text-[#665445]">
                    {colorCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={8}
                  value={colorCount}
                  onChange={(e) => setColorCount(Number(e.target.value))}
                  className="accent-[#8C6830] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#3D2E23] font-medium">{t.custom.allowedTurns}</span>
                  <span className="font-mono text-xs tabular-nums text-[#665445]">
                    {maxAttempts}
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={15}
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  className="accent-[#8C6830] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex flex-col">
                  <span className="text-[#3D2E23] font-medium">{t.custom.repeatColors}</span>
                  {duplicatesForced && (
                    <span className="text-xs text-[#665445]">
                      {t.custom.repeatsForced}
                    </span>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={effectiveDuplicates}
                  disabled={duplicatesForced}
                  onChange={(e) => setAllowDuplicates(e.target.checked)}
                  className="w-4 h-4 accent-[#8C6830] cursor-pointer disabled:opacity-50"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="brass-button w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
            >
              {t.custom.startCustom}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
