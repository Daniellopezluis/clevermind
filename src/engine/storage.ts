import { LEVELS } from './levels';
import type { StatsData } from './types';

const STORAGE_KEY = 'clevermind.stats.v1';

export const DEFAULT_STATS: StatsData = {
  unlockedLevelIndex: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
  bestAttemptsByLevel: {},
};

export function loadStats(): StatsData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS, bestAttemptsByLevel: {} };
    const parsed = JSON.parse(raw) as Partial<StatsData>;
    return {
      unlockedLevelIndex: Math.max(
        0,
        Math.min(LEVELS.length - 1, Number(parsed.unlockedLevelIndex ?? 0))
      ),
      gamesPlayed: Number(parsed.gamesPlayed ?? 0),
      gamesWon: Number(parsed.gamesWon ?? 0),
      currentStreak: Number(parsed.currentStreak ?? 0),
      bestStreak: Number(parsed.bestStreak ?? 0),
      bestAttemptsByLevel: { ...(parsed.bestAttemptsByLevel ?? {}) },
    };
  } catch {
    return { ...DEFAULT_STATS, bestAttemptsByLevel: {} };
  }
}

export function saveStats(stats: StatsData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function recordGameOutcome(
  prev: StatsData,
  outcome: { won: boolean; attemptsUsed: number; levelId?: string }
): StatsData {
  const next: StatsData = {
    ...prev,
    gamesPlayed: prev.gamesPlayed + 1,
    gamesWon: prev.gamesWon + (outcome.won ? 1 : 0),
    currentStreak: outcome.won ? prev.currentStreak + 1 : 0,
    bestStreak: outcome.won
      ? Math.max(prev.bestStreak, prev.currentStreak + 1)
      : prev.bestStreak,
    bestAttemptsByLevel: { ...prev.bestAttemptsByLevel },
  };

  if (outcome.won && outcome.levelId) {
    const currentBest = next.bestAttemptsByLevel[outcome.levelId];
    if (currentBest === undefined || outcome.attemptsUsed < currentBest) {
      next.bestAttemptsByLevel[outcome.levelId] = outcome.attemptsUsed;
    }

    const level = LEVELS.find((l) => l.id === outcome.levelId);
    if (level && level.index + 1 > next.unlockedLevelIndex) {
      next.unlockedLevelIndex = Math.min(LEVELS.length - 1, level.index + 1);
    }
  }

  saveStats(next);
  return next;
}
