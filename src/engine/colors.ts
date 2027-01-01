import type { PegColorDef, PegColorId } from './types';

export const PEG_COLORS: readonly PegColorDef[] = [
  {
    id: 'terracotta',
    name: 'Terracotta',
    base: '#C94A38',
    highlight: '#EC7D6A',
    shadow: '#7E2419',
    rim: '#A23324',
    symbolColor: 'rgba(255, 248, 242, 0.88)',
    symbol: 'circle',
    keyHint: '1',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    base: '#2D5DA1',
    highlight: '#5F92DA',
    shadow: '#173561',
    rim: '#21477E',
    symbolColor: 'rgba(244, 248, 255, 0.88)',
    symbol: 'triangle',
    keyHint: '2',
  },
  {
    id: 'ochre',
    name: 'Ochre',
    base: '#D99B26',
    highlight: '#F6CB65',
    shadow: '#8A5C0C',
    rim: '#B37B15',
    symbolColor: 'rgba(64, 41, 6, 0.78)',
    symbol: 'square',
    keyHint: '3',
  },
  {
    id: 'sage',
    name: 'Jade',
    base: '#3B7D63',
    highlight: '#68B294',
    shadow: '#1E4A39',
    rim: '#2B614C',
    symbolColor: 'rgba(242, 252, 248, 0.88)',
    symbol: 'diamond',
    keyHint: '4',
  },
  {
    id: 'plum',
    name: 'Plum',
    base: '#7D4273',
    highlight: '#B472A9',
    shadow: '#472141',
    rim: '#62315A',
    symbolColor: 'rgba(252, 244, 251, 0.88)',
    symbol: 'star',
    keyHint: '5',
  },
  {
    id: 'ivory',
    name: 'Ivory',
    base: '#EDE5D5',
    highlight: '#FFFDF8',
    shadow: '#ACA08A',
    rim: '#CEC3AE',
    symbolColor: 'rgba(72, 58, 43, 0.75)',
    symbol: 'ring',
    keyHint: '6',
  },
  {
    id: 'coral',
    name: 'Persimmon',
    base: '#E0724A',
    highlight: '#FA9F7C',
    shadow: '#943F20',
    rim: '#BE5833',
    symbolColor: 'rgba(255, 249, 244, 0.88)',
    symbol: 'cross',
    keyHint: '7',
  },
  {
    id: 'charcoal',
    name: 'Obsidian',
    base: '#33302D',
    highlight: '#645F5A',
    shadow: '#141211',
    rim: '#23201E',
    symbolColor: 'rgba(242, 236, 226, 0.85)',
    symbol: 'hex',
    keyHint: '8',
  },
] as const;

export const PEG_COLOR_MAP: Record<PegColorId, PegColorDef> = Object.fromEntries(
  PEG_COLORS.map((c) => [c.id, c])
) as Record<PegColorId, PegColorDef>;

export function getPalette(colorCount: number): PegColorDef[] {
  return PEG_COLORS.slice(0, Math.max(2, Math.min(colorCount, PEG_COLORS.length)));
}
