import { useRef, type PointerEvent } from 'react';
import { Check, RotateCcw, Undo2 } from 'lucide-react';
import type { PegColorDef, PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import { Peg } from './Peg';

export interface ActiveDrag {
  colorId: PegColorId;
  x: number;
  y: number;
  isTouch: boolean;
}

interface ColorTrayProps {
  palette: PegColorDef[];
  showSymbols: boolean;
  canUndo: boolean;
  canCheck: boolean;
  disabled: boolean;
  t: Translations;
  onPickColor: (colorId: PegColorId) => void;
  onDragStart: (drag: ActiveDrag) => void;
  onDragMove: (x: number, y: number, isTouch: boolean) => void;
  onDragEnd: (colorId: PegColorId, x: number, y: number, isTouch: boolean) => void;
  onUndo: () => void;
  onClear: () => void;
  onCheck: () => void;
}

const DRAG_THRESHOLD_PX = 6;

export function ColorTray({
  palette,
  showSymbols,
  canUndo,
  canCheck,
  disabled,
  t,
  onPickColor,
  onDragStart,
  onDragMove,
  onDragEnd,
  onUndo,
  onClear,
  onCheck,
}: ColorTrayProps) {
  const suppressClickRef = useRef(false);

  const handlePointerDown = (
    e: PointerEvent<HTMLButtonElement>,
    colorId: PegColorId
  ) => {
    if (disabled) return;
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
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        dragging = true;
        suppressClickRef.current = true;
        onDragStart({
          colorId,
          x: ev.clientX,
          y: ev.clientY,
          isTouch,
        });
      }
      if (dragging) {
        onDragMove(ev.clientX, ev.clientY, isTouch);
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
        onDragEnd(colorId, endX, endY, isTouch);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 50);
      }
    };

    const onUp = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const endX = ev.clientX || lastX;
      const endY = ev.clientY || lastY;
      finishDrag(endX, endY);
    };

    const onCancel = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      // On iOS Safari, if WebKit still cancels a touch drag mid-flight,
      // commit using the last known pointer position rather than dropping it.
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
    <section
      aria-label={t.tray.title}
      className="tray-panel rounded-t-2xl lg:rounded-2xl p-3 sm:p-4 lg:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-5 flex flex-col gap-3 lg:gap-4"
    >
      <div className="hidden lg:flex items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-[#2A1F17]">
          {t.tray.title}
        </h2>
        <span className="text-xs text-[#665445]">
          {t.tray.hint(palette.length)}
        </span>
      </div>

      {/* Ceramic pegs grid */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
        {palette.map((color) => {
          const localizedName = t.colors[color.id];
          return (
            <button
              key={color.id}
              type="button"
              disabled={disabled}
              onPointerDown={(e) => handlePointerDown(e, color.id)}
              onClick={() => {
                if (suppressClickRef.current) return;
                onPickColor(color.id);
              }}
              aria-label={t.tray.placePegAria(localizedName, color.keyHint)}
              style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
              className="group relative flex flex-col items-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-1.5 rounded-xl bg-[#E9DFCE]/80 hover:bg-[#E1D4BE] active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none transition-all cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <Peg
                colorId={color.id}
                size="md"
                showSymbol={showSymbols}
                label={localizedName}
                interactive
              />
              <span className="text-[11px] sm:text-xs font-medium text-[#3A2B20] leading-none">
                {localizedName}
              </span>
              <span className="hidden sm:inline absolute top-1.5 right-2 font-mono text-[10px] text-[#59483B] tabular-nums">
                {color.keyHint}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row action bar */}
      <div className="flex items-center gap-2 pt-0.5 lg:pt-1">
        <button
          type="button"
          onClick={onUndo}
          disabled={disabled || !canUndo}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#3D2E23] bg-[#E5DAC8] hover:bg-[#DBD0BC] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation"
          title={t.tray.undoTitle}
        >
          <Undo2 className="w-4 h-4" />
          <span>{t.tray.undo}</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          disabled={disabled || !canUndo}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#3D2E23] bg-[#E5DAC8] hover:bg-[#DBD0BC] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation"
          title={t.tray.clearTitle}
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden sm:inline">{t.tray.clear}</span>
        </button>

        <button
          type="button"
          onClick={onCheck}
          disabled={disabled || !canCheck}
          className="brass-button flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer touch-manipulation"
          title={t.tray.checkRowTitle}
        >
          <Check className="w-4 h-4 stroke-[2.4]" />
          <span>{t.tray.checkRow}</span>
        </button>
      </div>
    </section>
  );
}
