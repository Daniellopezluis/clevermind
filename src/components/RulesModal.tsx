import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { GameConfig } from '../engine/types';
import type { Translations } from '../i18n/translations';

interface RulesModalProps {
  open: boolean;
  config: GameConfig;
  t: Translations;
  onClose: () => void;
}

export function RulesModal({ open, config, t, onClose }: RulesModalProps) {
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

  const repeatsAllowed =
    config.allowDuplicates || config.positions > config.colorCount;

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
          aria-labelledby="rules-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-md rounded-2xl p-5 sm:p-6 flex flex-col gap-4 text-sm text-[#3D2E23] leading-relaxed"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="rules-modal-title"
                className="font-display text-xl font-semibold text-[#2A1F17]"
              >
                {t.rules.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.rules.closeAria}
                className="-mr-1.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p>
              {t.rules.intro(
                config.positions,
                config.colorCount,
                config.maxAttempts,
                repeatsAllowed
              )}
            </p>

            <div className="rounded-xl bg-[#E8DEC9]/75 p-3.5 flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <span className="key-peg-exact w-3.5 h-3.5 rounded-full shrink-0 mt-1" />
                <span>
                  <strong className="text-[#2A1F17]">{t.rules.brassLabel}</strong>{' '}
                  {t.rules.brassDesc}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="key-peg-misplaced w-3.5 h-3.5 rounded-full shrink-0 mt-1" />
                <span>
                  <strong className="text-[#2A1F17]">{t.rules.ivoryLabel}</strong>{' '}
                  {t.rules.ivoryDesc}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#665445]">
              {t.rules.footer(config.colorCount)}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="brass-button w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
            >
              {t.rules.gotIt}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
