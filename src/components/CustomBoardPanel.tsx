import { useState } from 'react';
import type { GameConfig } from '../engine/types';
import type { Translations } from '../i18n/translations';

interface CustomBoardPanelProps {
  currentConfig: GameConfig;
  t: Translations;
  onApply: (config: GameConfig) => void;
  onClose: () => void;
}

export function CustomBoardPanel({
  currentConfig,
  t,
  onApply,
  onClose,
}: CustomBoardPanelProps) {
  const [positions, setPositions] = useState(currentConfig.positions);
  const [colorCount, setColorCount] = useState(currentConfig.colorCount);
  const [maxAttempts, setMaxAttempts] = useState(currentConfig.maxAttempts);
  const [allowDuplicates, setAllowDuplicates] = useState(currentConfig.allowDuplicates);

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
    <section
      aria-label={t.custom.title}
      className="tray-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-[#2A1F17]">
          {t.custom.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-[#665445] hover:text-[#2A1F17] cursor-pointer"
        >
          {t.custom.close}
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
                className={`px-3 py-1 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer ${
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
        className="brass-button w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
      >
        {t.custom.startCustom}
      </button>
    </section>
  );
}
