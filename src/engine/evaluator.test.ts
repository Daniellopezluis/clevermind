import { describe, expect, it } from 'vitest';
import { evaluateGuess, generateSecretCode } from './evaluator';
import type { PegColorId } from './types';

describe('evaluateGuess (5-position Megamente / Clevermind rules)', () => {
  it('returns 5 exact and 0 misplaced for an identical code', () => {
    const secret: PegColorId[] = ['terracotta', 'cobalt', 'ochre', 'sage', 'terracotta'];
    expect(evaluateGuess(secret, [...secret])).toEqual({ exact: 5, misplaced: 0 });
  });

  it('returns 0 exact and 0 misplaced when no colors match', () => {
    const secret: PegColorId[] = ['terracotta', 'terracotta', 'cobalt', 'cobalt', 'ochre'];
    const guess: PegColorId[] = ['sage', 'plum', 'ivory', 'coral', 'charcoal'];
    expect(evaluateGuess(secret, guess)).toEqual({ exact: 0, misplaced: 0 });
  });

  it('returns 0 exact and 5 misplaced for a full derangement', () => {
    const secret: PegColorId[] = ['terracotta', 'cobalt', 'ochre', 'sage', 'plum'];
    const guess: PegColorId[] = ['cobalt', 'ochre', 'sage', 'plum', 'terracotta'];
    expect(evaluateGuess(secret, guess)).toEqual({ exact: 0, misplaced: 5 });
  });

  it('does not double-count duplicate guessed colors against a single secret peg', () => {
    const secret: PegColorId[] = ['terracotta', 'cobalt', 'ochre', 'sage', 'terracotta'];
    const guess: PegColorId[] = ['terracotta', 'terracotta', 'terracotta', 'terracotta', 'terracotta'];
    expect(evaluateGuess(secret, guess)).toEqual({ exact: 2, misplaced: 0 });
  });

  it('handles mixed exact and misplaced duplicates accurately', () => {
    const secret: PegColorId[] = ['terracotta', 'terracotta', 'cobalt', 'ochre', 'sage'];
    const guess: PegColorId[] = ['terracotta', 'cobalt', 'terracotta', 'terracotta', 'terracotta'];
    // pos 0: terracotta exact (1 exact; remaining secret terracotta=1, cobalt=1, ochre=1, sage=1)
    // remaining guess: cobalt(1), terracotta(3) -> 1 cobalt misplaced + 1 terracotta misplaced = 2 misplaced
    expect(evaluateGuess(secret, guess)).toEqual({ exact: 1, misplaced: 2 });
  });

  it('throws if guess and secret lengths differ', () => {
    expect(() =>
      evaluateGuess(['terracotta', 'cobalt'], ['terracotta'])
    ).toThrow();
  });
});

describe('generateSecretCode', () => {
  it('generates a 5-peg code from 4 colors (duplicates naturally allowed)', () => {
    const code = generateSecretCode({
      positions: 5,
      colorCount: 4,
      maxAttempts: 10,
      allowDuplicates: true,
    });
    expect(code).toHaveLength(5);
    expect(new Set(code).size).toBeLessThanOrEqual(4);
  });

  it('respects allowDuplicates: false when colorCount >= positions', () => {
    const code = generateSecretCode({
      positions: 5,
      colorCount: 6,
      maxAttempts: 10,
      allowDuplicates: false,
    });
    expect(code).toHaveLength(5);
    expect(new Set(code).size).toBe(5);
  });
});
