import type { GuessEntry } from './types';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renders a 1080x1920 walnut-and-linen Instagram Story result card (spoiler-free)
 * entirely client-side using HTML5 Canvas.
 */
export async function renderStoryCardBlob(params: {
  locale: 'en' | 'es';
  puzzleNumber: number;
  positions: number;
  maxAttempts: number;
  history: GuessEntry[];
  won: boolean;
}): Promise<Blob | null> {
  const { locale, puzzleNumber, positions, maxAttempts, history, won } = params;
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Warm linen desk background
  const bgGrad = ctx.createRadialGradient(W * 0.28, H * 0.18, 40, W * 0.5, H * 0.5, H * 0.85);
  bgGrad.addColorStop(0, '#FAF5EC');
  bgGrad.addColorStop(0.55, '#EFE8DC');
  bgGrad.addColorStop(1, '#DFD3BF');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Editorial header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A1F17';
  ctx.font = '600 104px Fraunces, Georgia, serif';
  ctx.fillText('Clevermind', W / 2, 370);

  const subText =
    locale === 'es'
      ? `Reto Diario #${puzzleNumber}   ·   ${won ? `${history.length}/${maxAttempts}` : `X/${maxAttempts}`}`
      : `Daily Puzzle #${puzzleNumber}   ·   ${won ? `${history.length}/${maxAttempts}` : `X/${maxAttempts}`}`;
  ctx.fillStyle = '#665445';
  ctx.font = '600 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subText, W / 2, 444);

  // 3. Walnut board card holding spoiler-free pin rows
  const rowCount = Math.max(1, history.length);
  const rowHeight = rowCount <= 6 ? 88 : rowCount <= 9 ? 72 : 60;
  const pinRadius = rowCount <= 6 ? 22 : rowCount <= 9 ? 18 : 15;
  const boardW = 760;
  const boardPadY = 54;
  const boardH = boardPadY * 2 + rowCount * rowHeight + 48;
  const boardX = (W - boardW) / 2;
  const boardY = 520;

  ctx.save();
  ctx.shadowColor = 'rgba(42, 26, 15, 0.36)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetY = 24;
  const boardGrad = ctx.createLinearGradient(boardX, boardY, boardX + boardW, boardY + boardH);
  boardGrad.addColorStop(0, '#644430');
  boardGrad.addColorStop(0.5, '#4E3322');
  boardGrad.addColorStop(1, '#3D2618');
  ctx.fillStyle = boardGrad;
  roundRect(ctx, boardX, boardY, boardW, boardH, 38);
  ctx.fill();
  ctx.restore();

  // Subtle top bevel on board
  ctx.strokeStyle = 'rgba(255, 229, 198, 0.22)';
  ctx.lineWidth = 2;
  roundRect(ctx, boardX + 1, boardY + 1, boardW - 2, boardH - 2, 37);
  ctx.stroke();

  // Draw each row of spoiler-free feedback pins
  const pinGap = pinRadius * 3.1;
  const totalPinsW = (positions - 1) * pinGap;
  const startPinX = W / 2 - totalPinsW / 2 + 24;

  history.forEach((entry, rowIdx) => {
    const cy = boardY + boardPadY + rowIdx * rowHeight + rowHeight / 2;

    // Row number
    ctx.textAlign = 'right';
    ctx.fillStyle =
      rowIdx === history.length - 1 && won ? '#E8CB95' : 'rgba(223, 204, 183, 0.72)';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(String(rowIdx + 1), boardX + 92, cy + 8);

    const pins: Array<'exact' | 'misplaced' | 'empty'> = [];
    for (let i = 0; i < entry.feedback.exact; i++) pins.push('exact');
    for (let i = 0; i < entry.feedback.misplaced; i++) pins.push('misplaced');
    while (pins.length < positions) pins.push('empty');

    pins.forEach((kind, pIdx) => {
      const cx = startPinX + pIdx * pinGap;

      // Machined socket
      ctx.beginPath();
      ctx.arc(cx, cy, pinRadius + 5, 0, Math.PI * 2);
      ctx.fillStyle = '#1E120A';
      ctx.fill();

      if (kind !== 'empty') {
        const g = ctx.createRadialGradient(
          cx - pinRadius * 0.32,
          cy - pinRadius * 0.32,
          pinRadius * 0.12,
          cx,
          cy,
          pinRadius
        );
        if (kind === 'exact') {
          g.addColorStop(0, '#F4DFB0');
          g.addColorStop(0.55, '#C89D56');
          g.addColorStop(1, '#7D5922');
        } else {
          g.addColorStop(0, '#FFFDF8');
          g.addColorStop(0.58, '#E7DEC9');
          g.addColorStop(1, '#A5977E');
        }
        ctx.beginPath();
        ctx.arc(cx, cy, pinRadius, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    });
  });

  // Footer inside board
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(223, 204, 183, 0.85)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const footerStatus =
    locale === 'es'
      ? won
        ? 'Código resuelto'
        : 'Sin turnos restantes'
      : won
        ? 'Code solved'
        : 'Out of turns';
  ctx.fillText(footerStatus, W / 2, boardY + boardH - 26);

  // Playful challenge line below the board (above IG Link Sticker safe zone)
  const challengeLine =
    locale === 'es'
      ? won
        ? `Lo resolví en ${history.length} ${history.length === 1 ? 'turno' : 'turnos'}. ¿Me superas?`
        : 'Este me venció. ¿Puedes resolverlo?'
      : won
        ? `Solved in ${history.length} ${history.length === 1 ? 'turn' : 'turns'}. Can you beat me?`
        : 'This one got me. Can you solve it?';

  const challengeY = Math.min(boardY + boardH + 86, 1540);
  ctx.fillStyle = '#2A1F17';
  ctx.font = '600 40px Fraunces, Georgia, serif';
  ctx.fillText(challengeLine, W / 2, challengeY);

  // Quiet URL underneath
  ctx.fillStyle = '#665445';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('daniellopezluis.github.io/clevermind', W / 2, challengeY + 54);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
