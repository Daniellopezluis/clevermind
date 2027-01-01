import { useEffect, useRef, type DragEvent } from 'react';
import type { GuessFeedback, PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import { FeedbackWell } from './FeedbackWell';
import { Peg } from './Peg';

interface GuessRowProps {
  rowNumber: number;
  positions: number;
  pegs: Array<PegColorId | null>;
  feedback?: GuessFeedback;
  isActive: boolean;
  selectedSlot: number;
  showSymbols: boolean;
  t: Translations;
  onSlotClick: (slotIndex: number) => void;
  onSlotDrop: (slotIndex: number, colorId: PegColorId) => void;
}

export function GuessRow({
  rowNumber,
  positions,
  pegs,
  feedback,
  isActive,
  selectedSlot,
  showSymbols,
  t,
  onSlotClick,
  onSlotDrop,
}: GuessRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && rowRef.current && window.innerWidth < 1024) {
      rowRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
    if (!isActive) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: DragEvent<HTMLButtonElement>, slotIndex: number) => {
    if (!isActive) return;
    e.preventDefault();
    const colorId = e.dataTransfer.getData('text/plain') as PegColorId;
    if (colorId) {
      onSlotDrop(slotIndex, colorId);
    }
  };

  return (
    <div
      ref={rowRef}
      className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl transition-colors duration-200 scroll-mt-4 scroll-mb-44 ${
        isActive ? 'walnut-row-active' : ''
      }`}
    >
      {/* Tabular row number */}
      <span
        className={`w-5 text-right font-mono text-xs tabular-nums shrink-0 select-none ${
          isActive
            ? 'text-[#E8CB95] font-semibold'
            : feedback
              ? 'text-[#DFCCB7]'
              : 'text-[#CBB59B]/75'
        }`}
      >
        {rowNumber}
      </span>

      {/* Peg sockets */}
      <div className="flex-1 flex items-center justify-between gap-1.5 sm:gap-2.5">
        {Array.from({ length: positions }).map((_, slotIdx) => {
          const colorId = pegs[slotIdx] ?? null;
          const isNextTarget = isActive && slotIdx === selectedSlot;

          return (
            <button
              key={slotIdx}
              type="button"
              disabled={!isActive}
              onClick={() => onSlotClick(slotIdx)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, slotIdx)}
              aria-label={
                colorId
                  ? t.row.slotFilledAria(rowNumber, slotIdx + 1, t.colors[colorId], isActive)
                  : t.row.slotEmptyAria(rowNumber, slotIdx + 1)
              }
              className={`peg-socket relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-shadow touch-manipulation ${
                isNextTarget ? 'peg-socket-next' : ''
              } ${isActive ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {colorId && (
                <Peg
                  key={`${slotIdx}-${colorId}`}
                  colorId={colorId}
                  size="md"
                  showSymbol={showSymbols}
                  label={t.colors[colorId]}
                  animateIn
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback key-peg cluster */}
      <FeedbackWell positions={positions} feedback={feedback} t={t} />
    </div>
  );
}
