import { getPalette } from './colors';
import type { GameConfig, GuessFeedback, PegColorId } from './types';

/**
 * Evaluates a guess against the secret code using standard Mastermind / Megamente rules:
 * - exact: right color in the exact right position
 * - misplaced: right color in the wrong position (each peg counted at most once)
 */
export function evaluateGuess(
  secret: readonly PegColorId[],
  guess: readonly PegColorId[]
): GuessFeedback {
  if (secret.length !== guess.length) {
    throw new Error(
      `Guess length (${guess.length}) must match secret length (${secret.length}).`
    );
  }

  let exact = 0;
  const secretRemainder = new Map<PegColorId, number>();
  const guessRemainder = new Map<PegColorId, number>();

  for (let i = 0; i < secret.length; i++) {
    const s = secret[i];
    const g = guess[i];
    if (s === g) {
      exact++;
    } else {
      secretRemainder.set(s, (secretRemainder.get(s) ?? 0) + 1);
      guessRemainder.set(g, (guessRemainder.get(g) ?? 0) + 1);
    }
  }

  let misplaced = 0;
  for (const [color, guessCount] of guessRemainder.entries()) {
    const secretCount = secretRemainder.get(color) ?? 0;
    misplaced += Math.min(guessCount, secretCount);
  }

  return { exact, misplaced };
}

/**
 * Generates a secret code matching the given GameConfig.
 * When positions > colorCount, duplicates are mathematically required.
 */
export function generateSecretCode(
  config: GameConfig,
  rng: () => number = Math.random
): PegColorId[] {
  const palette = getPalette(config.colorCount).map((c) => c.id);
  const mustAllowDuplicates = config.allowDuplicates || config.positions > palette.length;

  if (mustAllowDuplicates) {
    const code: PegColorId[] = [];
    for (let i = 0; i < config.positions; i++) {
      const idx = Math.floor(rng() * palette.length);
      code.push(palette[idx]);
    }
    return code;
  }

  // Fisher-Yates shuffle without replacement
  const pool = [...palette];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, config.positions);
}
