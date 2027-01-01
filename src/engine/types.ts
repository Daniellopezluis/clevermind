export type PegColorId =
  | 'terracotta'
  | 'cobalt'
  | 'ochre'
  | 'sage'
  | 'plum'
  | 'ivory'
  | 'coral'
  | 'charcoal';

export type PegSymbol =
  | 'circle'
  | 'triangle'
  | 'square'
  | 'diamond'
  | 'star'
  | 'ring'
  | 'cross'
  | 'hex';

export interface PegColorDef {
  id: PegColorId;
  name: string;
  base: string;
  highlight: string;
  shadow: string;
  rim: string;
  symbolColor: string;
  symbol: PegSymbol;
  keyHint: string;
}

export interface GameConfig {
  positions: number;
  colorCount: number;
  maxAttempts: number;
  allowDuplicates: boolean;
  levelId?: string;
}

export interface GuessFeedback {
  exact: number;
  misplaced: number;
}

export interface GuessEntry {
  guess: PegColorId[];
  feedback: GuessFeedback;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface LevelDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  positions: number;
  colorCount: number;
  maxAttempts: number;
  allowDuplicates: boolean;
}

export interface StatsData {
  unlockedLevelIndex: number;
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  bestAttemptsByLevel: Record<string, number>;
}
