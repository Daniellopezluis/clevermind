import { motion } from 'motion/react';
import type { GuessFeedback } from '../engine/types';
import type { Translations } from '../i18n/translations';

interface FeedbackWellProps {
  positions: number;
  feedback?: GuessFeedback;
  t: Translations;
}

export function FeedbackWell({ positions, feedback, t }: FeedbackWellProps) {
  const pegs: Array<'exact' | 'misplaced' | 'empty'> = [];

  if (feedback) {
    for (let i = 0; i < feedback.exact; i++) pegs.push('exact');
    for (let i = 0; i < feedback.misplaced; i++) pegs.push('misplaced');
  }
  while (pegs.length < positions) {
    pegs.push('empty');
  }

  // For 5 positions, arrange as 3 on top row, 2 centered on bottom row.
  // For 4 positions, arrange as 2 over 2.
  const topCount = Math.ceil(positions / 2);
  const topRow = pegs.slice(0, topCount);
  const bottomRow = pegs.slice(topCount);

  const renderPin = (kind: 'exact' | 'misplaced' | 'empty', idx: number) => (
    <span
      key={idx}
      className="key-socket relative w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full flex items-center justify-center"
    >
      {kind !== 'empty' && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 520,
            damping: 26,
            delay: idx * 0.055,
          }}
          className={`w-full h-full rounded-full ${
            kind === 'exact' ? 'key-peg-exact' : 'key-peg-misplaced'
          }`}
          title={
            kind === 'exact'
              ? t.feedback.exactTooltip
              : t.feedback.misplacedTooltip
          }
        />
      )}
    </span>
  );

  const ariaSummary = feedback
    ? t.feedback.summaryAria(feedback.exact, feedback.misplaced)
    : t.feedback.awaitingAria;

  return (
    <div
      className="feedback-well rounded-lg px-2 py-1.5 flex flex-col items-center justify-center gap-1.5 w-[58px] sm:w-[66px] shrink-0"
      aria-label={ariaSummary}
      title={ariaSummary}
    >
      <div className="flex items-center justify-center gap-1.5">
        {topRow.map((kind, i) => renderPin(kind, i))}
      </div>
      <div className="flex items-center justify-center gap-1.5">
        {bottomRow.map((kind, i) => renderPin(kind, topCount + i))}
      </div>
    </div>
  );
}
