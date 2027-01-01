import type { GameConfig, LevelDef } from './types';

export const LEVELS: readonly LevelDef[] = [
  {
    id: 'level-1',
    index: 0,
    name: 'Apprentice',
    subtitle: '5 holes, 4 colors, 12 turns',
    positions: 5,
    colorCount: 4,
    maxAttempts: 12,
    allowDuplicates: true,
  },
  {
    id: 'level-2',
    index: 1,
    name: 'Artisan',
    subtitle: '5 holes, 5 colors, 12 turns',
    positions: 5,
    colorCount: 5,
    maxAttempts: 12,
    allowDuplicates: true,
  },
  {
    id: 'level-3',
    index: 2,
    name: 'Architect',
    subtitle: '5 holes, 6 colors, 12 turns',
    positions: 5,
    colorCount: 6,
    maxAttempts: 12,
    allowDuplicates: true,
  },
  {
    id: 'level-4',
    index: 3,
    name: 'Scholar',
    subtitle: '5 holes, 7 colors, 12 turns',
    positions: 5,
    colorCount: 7,
    maxAttempts: 12,
    allowDuplicates: true,
  },
  {
    id: 'level-5',
    index: 4,
    name: 'Clevermind',
    subtitle: '5 holes, 8 colors, 12 turns',
    positions: 5,
    colorCount: 8,
    maxAttempts: 12,
    allowDuplicates: true,
  },
] as const;

export function levelToConfig(level: LevelDef): GameConfig {
  return {
    positions: level.positions,
    colorCount: level.colorCount,
    maxAttempts: level.maxAttempts,
    allowDuplicates: level.allowDuplicates,
    levelId: level.id,
  };
}
