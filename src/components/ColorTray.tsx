import type { DragEvent } from 'react';
import { Check, RotateCcw, Undo2 } from 'lucide-react';
import type { PegColorDef, PegColorId } from '../engine/types';
import type { Translations } from '../i18n/translations';
import { Peg } from './Peg';

interface ColorTrayProps {
  palette: PegColorDef[];
  showSymbols: boolean;
  canUndo: boolean;
  canCheck: boolean;
  disabled: boolean;
  t: Translations;
  onPickColor: (colorId: PegColorId) => void;
  onUndo: () => void;
  onClear: () => void;
  onCheck: () => void;
}

export function ColorTray({
  palette,
  showSymbols,
  canUndo,
  canCheck,
  disabled,
  t,
  onPickColor,
  onUndo,
  onClear,
  onCheck,
}: ColorTrayProps) {
  const handleDragStart = (e: DragEvent<HTMLButtonElement>, colorId: PegColorId) => {
    e.dataTransfer.setData('text/plain', colorId);
    e.dataTransfer.effectAllowed = 'copy';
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
              draggable={!disabled}
              onDragStart={(e) => handleDragStart(e, color.id)}
              onClick={() => onPickColor(color.id)}
              aria-label={t.tray.placePegAria(localizedName, color.keyHint)}
              className="group relative flex flex-col items-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-1.5 rounded-xl bg-[#E9DFCE]/80 hover:bg-[#E1D4BE] active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer touch-manipulation"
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
