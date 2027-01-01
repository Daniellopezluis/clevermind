import { motion } from 'motion/react';
import { PEG_COLOR_MAP } from '../engine/colors';
import type { PegColorId, PegSymbol } from '../engine/types';

interface PegProps {
  colorId: PegColorId;
  size?: 'sm' | 'md' | 'lg';
  showSymbol?: boolean;
  interactive?: boolean;
  animateIn?: boolean;
  label?: string;
}

const SIZE_CLASSES: Record<NonNullable<PegProps['size']>, string> = {
  sm: 'w-7 h-7',
  md: 'w-8 h-8 sm:w-10 sm:h-10',
  lg: 'w-10 h-10 sm:w-11 sm:h-11',
};

function CarvedSymbol({ symbol, color }: { symbol: PegSymbol; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-[46%] h-[46%] pointer-events-none select-none"
      fill="none"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {symbol === 'circle' && <circle cx="12" cy="12" r="5" />}
      {symbol === 'triangle' && <polygon points="12 6 18 17 6 17" />}
      {symbol === 'square' && <rect x="7" y="7" width="10" height="10" rx="1.5" />}
      {symbol === 'diamond' && <polygon points="12 5 19 12 12 19 5 12" />}
      {symbol === 'star' && (
        <polygon points="12 5 14.2 9.5 19 10.2 15.5 13.6 16.3 18.4 12 16.1 7.7 18.4 8.5 13.6 5 10.2 9.8 9.5" />
      )}
      {symbol === 'ring' && (
        <>
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" fill={color} stroke="none" />
        </>
      )}
      {symbol === 'cross' && (
        <>
          <line x1="12" y1="6" x2="12" y2="18" />
          <line x1="6" y1="12" x2="18" y2="12" />
        </>
      )}
      {symbol === 'hex' && <polygon points="12 5 18 8.5 18 15.5 12 19 6 15.5 6 8.5" />}
    </svg>
  );
}

export function Peg({
  colorId,
  size = 'md',
  showSymbol = false,
  interactive = false,
  animateIn = false,
  label,
}: PegProps) {
  const def = PEG_COLOR_MAP[colorId];

  const pegStyle = {
    background: `radial-gradient(circle at 32% 26%, ${def.highlight} 0%, ${def.base} 52%, ${def.shadow} 100%)`,
    boxShadow: `0 4px 8px rgba(20, 11, 6, 0.48), 0 1px 2px rgba(20, 11, 6, 0.35), inset 0 1.5px 2px rgba(255, 255, 255, 0.38), inset 0 -2px 4px rgba(0, 0, 0, 0.32)`,
  };

  return (
    <motion.span
      initial={animateIn ? { scale: 1.18, y: -5, opacity: 0.7 } : false}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.7 }}
      style={pegStyle}
      aria-label={label ?? def.name}
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 ${SIZE_CLASSES[size]} ${
        interactive ? 'transition-transform duration-150 group-hover:-translate-y-0.5' : ''
      }`}
    >
      {/* Subtle ceramic top glaze specular dot (radial-gradient avoids GPU blur filter pass) */}
      <span
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0) 72%)',
        }}
        className="pointer-events-none absolute top-[11%] left-[16%] w-[34%] h-[24%] rounded-full -rotate-25"
      />
      {showSymbol && <CarvedSymbol symbol={def.symbol} color={def.symbolColor} />}
    </motion.span>
  );
}
