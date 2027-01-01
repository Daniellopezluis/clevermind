import { generateSecretCode } from './evaluator';
import type { GameConfig, GameStatus, GuessEntry, PegColorId } from './types';

export const DAILY_EPOCH = '2027-01-01';
const DAILY_STORAGE_KEY = 'clevermind.daily.v1';
const SHARE_URL = 'https://daniellopezluis.github.io/clevermind/';

export const DAILY_CONFIG: GameConfig = {
  positions: 5,
  colorCount: 5,
  maxAttempts: 12,
  allowDuplicates: true,
  levelId: 'daily',
};

/** Returns local calendar date string YYYY-MM-DD */
export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 1-indexed puzzle number since DAILY_EPOCH */
export function getDailyPuzzleNumber(dateKey: string): number {
  const [ey, em, ed] = DAILY_EPOCH.split('-').map(Number);
  const [y, m, d] = dateKey.split('-').map(Number);
  const epochUtc = Date.UTC(ey, em - 1, ed);
  const currentUtc = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((currentUtc - epochUtc) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

/** FNV-1a 32-bit string hash */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Deterministic PRNG (Mulberry32) */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generates the exact same 5-peg code for everyone on a given YYYY-MM-DD date */
export function getDailySecretCode(dateKey: string): PegColorId[] {
  const seed = hashString(`clevermind-daily-v1:${dateKey}`);
  const rng = mulberry32(seed);
  return generateSecretCode(DAILY_CONFIG, rng);
}

export interface DailyProgress {
  dateKey: string;
  history: GuessEntry[];
  status: GameStatus;
}

export function loadDailyProgress(dateKey: string): DailyProgress | null {
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DailyProgress>;
    if (parsed.dateKey !== dateKey) return null;
    if (!Array.isArray(parsed.history)) return null;
    const status: GameStatus =
      parsed.status === 'won' || parsed.status === 'lost'
        ? parsed.status
        : 'playing';
    return {
      dateKey,
      history: parsed.history,
      status,
    };
  } catch {
    return null;
  }
}

export function saveDailyProgress(progress: DailyProgress): void {
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

/** Builds a spoiler-free Wordle-style shareable emoji grid */
export function buildShareText(params: {
  locale: 'en' | 'es';
  puzzleNumber: number;
  positions: number;
  maxAttempts: number;
  history: GuessEntry[];
  won: boolean;
}): string {
  const { locale, puzzleNumber, positions, maxAttempts, history, won } = params;
  const label =
    locale === 'es'
      ? `Clevermind Diario #${puzzleNumber}`
      : `Clevermind Daily #${puzzleNumber}`;
  const score = won ? `${history.length}/${maxAttempts}` : `X/${maxAttempts}`;

  const rows = history.map(({ feedback }) => {
    const exactPins = '🟡'.repeat(feedback.exact);
    const misplacedPins = '⚪'.repeat(feedback.misplaced);
    const emptyPins = '⚫'.repeat(
      Math.max(0, positions - feedback.exact - feedback.misplaced)
    );
    return `${exactPins}${misplacedPins}${emptyPins}`;
  });

  const challenge =
    locale === 'es'
      ? won
        ? `Lo resolví en ${history.length} ${history.length === 1 ? 'turno' : 'turnos'}. ¿Me superas?`
        : 'Este me venció. ¿Puedes resolverlo?'
      : won
        ? `Solved in ${history.length} ${history.length === 1 ? 'turn' : 'turns'}. Can you beat me?`
        : 'This one got me. Can you solve it?';

  return `${label} ${score}\n${challenge}\n\n${rows.join('\n')}\n\n${SHARE_URL}`;
}
