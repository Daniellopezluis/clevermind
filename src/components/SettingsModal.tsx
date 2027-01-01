import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Shapes, Volume2, VolumeX, X } from 'lucide-react';
import type { Locale, Translations } from '../i18n/translations';

interface SettingsModalProps {
  open: boolean;
  locale: Locale;
  soundOn: boolean;
  showSymbols: boolean;
  t: Translations;
  onSelectLocale: (locale: Locale) => void;
  onToggleSound: () => void;
  onToggleSymbols: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  locale,
  soundOn,
  showSymbols,
  t,
  onSelectLocale,
  onToggleSound,
  onToggleSymbols,
  onClose,
}: SettingsModalProps) {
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
          aria-labelledby="settings-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-sm rounded-2xl p-5 sm:p-6 flex flex-col gap-5 text-sm text-[#3D2E23]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="settings-modal-title"
                className="font-display text-xl font-semibold text-[#2A1F17]"
              >
                {t.settings.title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.settings.closeAria}
                className="-mr-1.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {/* Language selector */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[#2A1F17]">
                    {t.settings.language}
                  </div>
                  <div className="text-xs text-[#665445]">
                    {t.settings.languageDesc}
                  </div>
                </div>
                <div className="inline-flex rounded-xl bg-[#E5DAC8] p-1 shrink-0">
                  {(['en', 'es'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onSelectLocale(code)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer touch-manipulation ${
                        locale === code
                          ? 'bg-[#523624] text-[#F4EDE0]'
                          : 'text-[#3D2E23] hover:text-[#2A1F17]'
                      }`}
                    >
                      {code === 'en' ? 'English' : 'Español'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[1px] bg-[#523624]/10" />

              {/* Sound toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={soundOn}
                onClick={onToggleSound}
                className="flex items-center justify-between gap-3 text-left cursor-pointer touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-xl bg-[#E5DAC8] text-[#3D2E23]">
                    {soundOn ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </span>
                  <div>
                    <div className="font-medium text-[#2A1F17]">
                      {t.settings.sound}
                    </div>
                    <div className="text-xs text-[#665445]">
                      {t.settings.soundDesc}
                    </div>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                    soundOn ? 'bg-[#523624]' : 'bg-[#D2C5B0]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-[#F8F3EA] shadow transition-transform mt-0.5 ${
                      soundOn ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>

              {/* Carved symbols toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={showSymbols}
                onClick={onToggleSymbols}
                className="flex items-center justify-between gap-3 text-left cursor-pointer touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-xl bg-[#E5DAC8] text-[#3D2E23]">
                    <Shapes className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-medium text-[#2A1F17]">
                      {t.settings.symbols}
                    </div>
                    <div className="text-xs text-[#665445]">
                      {t.settings.symbolsDesc}
                    </div>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                    showSymbols ? 'bg-[#523624]' : 'bg-[#D2C5B0]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-[#F8F3EA] shadow transition-transform mt-0.5 ${
                      showSymbols ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="brass-button w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
            >
              {t.settings.done}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
