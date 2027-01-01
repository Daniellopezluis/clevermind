import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, LockOpen } from 'lucide-react';
import { tactileAudio } from '../audio/tactileAudio';
import type { GameStatus, PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import { Peg } from './Peg';

interface CodeShieldProps {
  secret: PegColorId[];
  previousSecret: PegColorId[] | null;
  wasRevealed: boolean;
  status: GameStatus;
  showSymbols: boolean;
  resetPulse: number;
  t: Translations;
}

type ResetPhase = 'idle' | 'clearing' | 'placing' | 'closing';

/** Tactile neutral brass-tinted mystery peg shown while loading a fresh hidden code */
function MysteryPeg() {
  return (
    <span
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 32% 26%, #E5C992 0%, #9E7840 54%, #523919 100%)',
        boxShadow:
          '0 4px 8px rgba(20, 11, 6, 0.48), inset 0 1.5px 2px rgba(255, 246, 224, 0.45), inset 0 -2px 4px rgba(0, 0, 0, 0.35)',
      }}
      className="relative inline-flex items-center justify-center rounded-full shrink-0 w-8 h-8 sm:w-10 sm:h-10"
    >
      <span className="w-2 h-2 rounded-full bg-[#3A2512]/55 shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
    </span>
  );
}

export function CodeShield({
  secret,
  previousSecret,
  wasRevealed,
  status,
  showSymbols,
  resetPulse,
  t,
}: CodeShieldProps) {
  const revealed = status !== 'playing';
  const [phase, setPhase] = useState<ResetPhase>('idle');

  useEffect(() => {
    if (resetPulse === 0) return;

    // 1. Open shield & lift old pegs out one by one
    setPhase('clearing');
    const timers: number[] = [];

    // 2. Drop new hidden pegs into sockets one by one with soft wood clicks
    timers.push(
      window.setTimeout(() => {
        setPhase('placing');
        secret.forEach((_, idx) => {
          timers.push(
            window.setTimeout(() => {
              tactileAudio.playPegPlace(idx);
            }, idx * 55)
          );
        });
      }, 360)
    );

    // 3. Slide shield shut & play latch click
    timers.push(
      window.setTimeout(() => {
        setPhase('closing');
        tactileAudio.playNewBoard();
      }, 360 + secret.length * 55 + 160)
    );

    // 4. Settle back to idle
    timers.push(
      window.setTimeout(() => {
        setPhase('idle');
      }, 360 + secret.length * 55 + 1150)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [resetPulse, secret]);

  const isShieldOpen = revealed || phase === 'clearing' || phase === 'placing';
  const isAnimatingReset = phase !== 'idle';

  return (
    <div className="relative flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl walnut-recess overflow-hidden">
      {/* Row indicator alignment spacer */}
      <div
        className="w-5 flex items-center justify-center text-[#C49A57]/80 shrink-0"
        aria-hidden="true"
      >
        {isShieldOpen ? (
          <LockOpen className="w-3.5 h-3.5" />
        ) : (
          <Lock className="w-3.5 h-3.5" />
        )}
      </div>

      {/* The secret sockets */}
      <div className="relative flex-1 flex items-center justify-between gap-1.5 sm:gap-2.5">
        {secret.map((colorId, index) => {
          const oldColor = previousSecret?.[index];

          return (
            <div
              key={index}
              className="peg-socket w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center overflow-visible"
            >
              <AnimatePresence mode="wait">
                {revealed ? (
                  <motion.div
                    key={`revealed-${resetPulse}-${index}`}
                    className="flex items-center justify-center"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 26,
                      delay: index * 0.04,
                    }}
                  >
                    <Peg colorId={colorId} size="md" showSymbol={showSymbols} label={t.colors[colorId]} />
                  </motion.div>
                ) : phase === 'clearing' ? (
                  <motion.div
                    key={`clearing-${resetPulse}-${index}`}
                    className="flex items-center justify-center"
                    initial={{ y: 0, scale: 1, opacity: 1 }}
                    animate={{ y: -14, scale: 0.72, opacity: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: 0.08 + index * 0.045,
                      ease: 'easeIn',
                    }}
                  >
                    {wasRevealed && oldColor ? (
                      <Peg colorId={oldColor} size="md" showSymbol={showSymbols} label={t.colors[oldColor]} />
                    ) : (
                      <MysteryPeg />
                    )}
                  </motion.div>
                ) : phase === 'placing' || phase === 'closing' ? (
                  <motion.div
                    key={`placing-${resetPulse}-${index}`}
                    className="flex items-center justify-center"
                    initial={{ y: -16, scale: 1.12, opacity: 0 }}
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 480,
                      damping: 26,
                      delay: index * 0.055,
                    }}
                  >
                    <MysteryPeg />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Physical sliding walnut shield */}
        <motion.div
          initial={false}
          animate={{
            x: isShieldOpen ? '108%' : '0%',
            opacity: isShieldOpen ? 0.15 : 1,
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 25 }}
          aria-hidden={isShieldOpen}
          className="code-shield-lid absolute -inset-1 rounded-lg flex items-center justify-between px-4 pointer-events-none will-change-transform"
        >
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C49A57]/45 to-transparent" />
          <span
            className={`px-3 font-display text-sm font-medium tracking-wide transition-colors duration-300 ${
              phase === 'closing' ? 'text-[#F6DFAC]' : 'text-[#E6C994]'
            }`}
          >
            {phase === 'closing' ? t.shield.newCodeSet : t.shield.hiddenCode}
          </span>
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C49A57]/45 to-transparent" />
        </motion.div>
      </div>

      {/* Right badge matching FeedbackWell width */}
      <div className="w-[58px] sm:w-[66px] shrink-0 flex items-center justify-center">
        <span
          className={`text-xs font-medium px-2 py-1 rounded-md transition-colors duration-200 ${
            status === 'won'
              ? 'bg-[#C49A57]/25 text-[#F0D39A]'
              : status === 'lost'
                ? 'bg-[#C94A38]/25 text-[#F5B2A8]'
                : isAnimatingReset
                  ? 'bg-[#C49A57]/20 text-[#F0D39A]'
                  : 'text-[#DFCCB7]'
          }`}
        >
          {status === 'won'
            ? t.shield.cracked
            : status === 'lost'
              ? t.shield.revealed
              : phase === 'clearing' || phase === 'placing'
                ? t.shield.setting
                : phase === 'closing'
                  ? t.shield.locked
                  : t.shield.secret}
        </span>
      </div>
    </div>
  );
}
