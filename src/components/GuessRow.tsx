import { useEffect, useRef, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import type { GuessFeedback, PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import type { ActiveDrag } from './ColorTray';
import { FeedbackWell } from './FeedbackWell';
import { Peg } from './Peg';

interface GuessRowProps {
  rowNumber: number;
  positions: number;
  pegs: Array<PegColorId | null>;
  feedback?: GuessFeedback;
  isActive: boolean;
  isWinningRow?: boolean;
  selectedSlot: number;
  hoveredSlot: number | null;
  draggingFromSlot: number | null;
  showSymbols: boolean;
  t: Translations;
  onSlotClick: (slotIndex: number) => void;
  onSlotDragStart?: (drag: ActiveDrag) => void;
  onSlotDragMove?: (x: number, y: number, isTouch: boolean) => void;
  onSlotDragEnd?: (
    colorId: PegColorId,
    x: number,
    y: number,
    isTouch: boolean,
    sourceSlot: number
  ) => void;
}

const DRAG_THRESHOLD_PX = 6;

export function GuessRow({
  rowNumber,
  positions,
  pegs,
  feedback,
  isActive,
  isWinningRow = false,
  selectedSlot,
  hoveredSlot,
  draggingFromSlot,
  showSymbols,
  t,
  onSlotClick,
  onSlotDragStart,
  onSlotDragMove,
  onSlotDragEnd,
}: GuessRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (isActive && rowRef.current && window.innerWidth < 1024) {
      rowRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  const handleSlotPointerDown = (
    e: PointerEvent<HTMLButtonElement>,
    slotIdx: number,
    colorId: PegColorId | null
  ) => {
    if (!isActive || !colorId || !onSlotDragStart || !onSlotDragMove || !onSlotDragEnd) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    let lastX = startX;
    let lastY = startY;
    const isTouch = e.pointerType === 'touch';
    let dragging = false;

    const preventTouchScroll = (ev: TouchEvent) => {
      if (dragging && ev.cancelable) {
        ev.preventDefault();
      }
    };

    const onMove = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) >= DRAG_THRESHOLD_PX) {
        dragging = true;
        suppressClickRef.current = true;
        onSlotDragStart({
          colorId,
          x: ev.clientX,
          y: ev.clientY,
          isTouch,
          sourceSlot: slotIdx,
        });
      }
      if (dragging) {
        onSlotDragMove(ev.clientX, ev.clientY, isTouch);
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (isTouch) {
        window.removeEventListener('touchmove', preventTouchScroll);
      }
    };

    const finishDrag = (endX: number, endY: number) => {
      cleanup();
      if (dragging) {
        onSlotDragEnd(colorId, endX, endY, isTouch, slotIdx);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 50);
      }
    };

    const onUp = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      finishDrag(ev.clientX || lastX, ev.clientY || lastY);
    };

    const onCancel = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      finishDrag(lastX, lastY);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    if (isTouch) {
      window.addEventListener('touchmove', preventTouchScroll, { passive: false });
    }
  };

  return (
    <div
      ref={rowRef}
      className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl transition-colors duration-200 scroll-mt-4 scroll-mb-44 ${
        isWinningRow ? 'walnut-row-won' : isActive ? 'walnut-row-active' : ''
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
          const isDropHovered = isActive && hoveredSlot === slotIdx;
          const isBeingDragged = isActive && draggingFromSlot === slotIdx;

          return (
            <button
              key={slotIdx}
              type="button"
              disabled={!isActive}
              data-drop-slot={isActive ? slotIdx : undefined}
              onPointerDown={(e) => handleSlotPointerDown(e, slotIdx, colorId)}
              onClick={() => {
                if (suppressClickRef.current) return;
                onSlotClick(slotIdx);
              }}
              style={
                isActive && colorId
                  ? { WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }
                  : undefined
              }
              aria-label={
                colorId
                  ? t.row.slotFilledAria(rowNumber, slotIdx + 1, t.colors[colorId], isActive)
                  : t.row.slotEmptyAria(rowNumber, slotIdx + 1)
              }
              className={`peg-socket relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-transform select-none ${
                isActive && colorId ? 'touch-none cursor-grab active:cursor-grabbing' : 'touch-manipulation'
              } ${
                isDropHovered
                  ? 'ring-2 ring-[#F0D39A] scale-105'
                  : isNextTarget
                    ? 'peg-socket-next'
                    : ''
              } ${isActive && !colorId ? 'cursor-pointer' : ''} ${
                !isActive ? 'cursor-default' : ''
              }`}
            >
              {colorId && (
                <motion.span
                  animate={
                    isWinningRow
                      ? { y: [0, -11, 0], scale: [1, 1.12, 1] }
                      : { y: 0, scale: 1 }
                  }
                  transition={
                    isWinningRow
                      ? {
                          duration: 0.44,
                          delay: 0.14 + slotIdx * 0.075,
                          ease: [0.22, 1, 0.36, 1],
                        }
                      : { duration: 0.15 }
                  }
                  className={`flex items-center justify-center ${
                    isBeingDragged ? 'opacity-30 transition-opacity' : ''
                  }`}
                >
                  <Peg
                    key={`${slotIdx}-${colorId}`}
                    colorId={colorId}
                    size="md"
                    showSymbol={showSymbols}
                    label={t.colors[colorId]}
                    animateIn
                  />
                </motion.span>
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
