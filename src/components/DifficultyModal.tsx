import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, X } from 'lucide-react';
import { LEVELS, levelToConfig } from '../engine/levels';
import type { GameConfig, StatsData } from '../engine/types';
import type { Translations } from '../i18n/translations';

interface DifficultyModalProps {
  open: boolean;
  config: GameConfig;
  stats: StatsData;
  t: Translations;
  onSelectLevel: (nextConfig: GameConfig, levelId: string, colorCount: number) => void;
  onClose: () => void;
}

export function DifficultyModal({
  open,
  config,
  stats,
  t,
  onSelectLevel,
  onClose,
}: DifficultyModalProps) {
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
          aria-labelledby="difficulty-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-sm rounded-2xl p-5 sm:p-6 flex flex-col gap-4 text-sm text-[#3D2E23]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="difficulty-modal-title"
                  className="font-display text-xl font-semibold text-[#2A1F17] leading-tight"
                >
                  {t.difficulty.title}
                </h2>
                <p className="text-xs text-[#665445] mt-0.5">
                  {t.difficulty.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.difficulty.closeAria}
                className="-mr-1.5 -mt-0.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {LEVELS.map((level) => {
                const isUnlocked = level.index <= stats.unlockedLevelIndex;
                const isCurrent = config.levelId === level.id;
                const best = stats.bestAttemptsByLevel[level.id];
                const levelName = t.difficulty.levels[level.id] ?? level.name;

                return (
                  <button
                    key={level.id}
                    type="button"
                    disabled={!isUnlocked}
                    title={isUnlocked ? undefined : t.difficulty.lockedTooltip}
                    onClick={() => {
                      onSelectLevel(levelToConfig(level), level.id, level.colorCount);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors touch-manipulation ${
                      isCurrent
                        ? 'bg-[#523624] text-[#F4EDE0]'
                        : isUnlocked
                          ? 'bg-[#E9DFCE]/80 hover:bg-[#E1D4BE] text-[#2A1F17] cursor-pointer'
                          : 'bg-[#E9DFCE]/40 text-[#8A7A6B] cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {!isUnlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                      <div className="truncate">
                        <div className="text-sm font-semibold leading-tight">
                          {levelName}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isCurrent ? 'text-[#DFCBB5]' : 'text-[#665445]'
                          }`}
                        >
                          {t.difficulty.levelSubtitle(
                            level.positions,
                            level.colorCount,
                            level.maxAttempts
                          )}
                        </div>
                      </div>
                    </div>

                    {best !== undefined && (
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          isCurrent ? 'text-[#E2C38B]' : 'text-[#665445]'
                        }`}
                      >
                        {t.difficulty.best(best)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
