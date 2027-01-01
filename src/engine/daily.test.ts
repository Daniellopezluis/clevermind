import { describe, expect, it } from 'vitest';
import {
  buildShareText,
  getDailyPuzzleNumber,
  getDailySecretCode,
} from './daily';

describe('daily puzzle engine', () => {
  it('generates the exact same 5-peg code for the same date', () => {
    const first = getDailySecretCode('2027-01-01');
    const second = getDailySecretCode('2027-01-01');
    expect(first).toHaveLength(5);
    expect(first).toEqual(second);
  });

  it('generates different codes across different dates', () => {
    const day1 = getDailySecretCode('2027-01-01');
    const day2 = getDailySecretCode('2027-01-02');
    const day3 = getDailySecretCode('2027-01-03');
    expect(day1).not.toEqual(day2);
    expect(day2).not.toEqual(day3);
  });

  it('computes 1-indexed puzzle numbers from epoch', () => {
    expect(getDailyPuzzleNumber('2027-01-01')).toBe(1);
    expect(getDailyPuzzleNumber('2027-01-02')).toBe(2);
    expect(getDailyPuzzleNumber('2027-01-11')).toBe(11);
  });

  it('formats a spoiler-free shareable grid in EN and ES', () => {
    const text = buildShareText({
      locale: 'es',
      puzzleNumber: 4,
      positions: 5,
      maxAttempts: 12,
      won: true,
      history: [
        { guess: ['terracotta', 'cobalt', 'ochre', 'sage', 'plum'], feedback: { exact: 2, misplaced: 1 } },
        { guess: ['terracotta', 'cobalt', 'ochre', 'sage', 'plum'], feedback: { exact: 5, misplaced: 0 } },
      ],
    });
    expect(text).toContain('Clevermind Diario #4 2/12');
    expect(text).toContain('Lo resolví en 2 turnos. ¿Me superas?');
    expect(text).toContain('🟡🟡⚪⚫⚫');
    expect(text).toContain('🟡🟡🟡🟡🟡');
    expect(text).toContain('https://daniellopezluis.github.io/clevermind/');
  });
});
