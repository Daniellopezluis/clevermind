import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface ModesModalProps {
  open: boolean;
  title: string;
  closeAria: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModesModal({
  open,
  title,
  closeAria,
  onClose,
  children,
}: ModesModalProps) {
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
          aria-labelledby="modes-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="tray-panel w-full max-w-sm rounded-2xl p-5 flex flex-col gap-3.5 text-sm text-[#3D2E23]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="modes-modal-title"
                className="font-display text-xl font-semibold text-[#2A1F17]"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeAria}
                className="-mr-1.5 p-1.5 rounded-lg text-[#665445] hover:text-[#2A1F17] hover:bg-[#E5DAC8] transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
