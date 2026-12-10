import type { DataTableBadgeTone } from '@/components';

export interface GameFormatConfig {
  id: string;
  name: string;
  code: string;
  seatsPerTable: number;
  description: string;
  isActive: boolean;
}

export interface GameLevelConfig {
  id: string;
  name: string;
  description: string;
  badgeTone: DataTableBadgeTone;
  isActive: boolean;
}

export const INITIAL_GAME_FORMATS: GameFormatConfig[] = [
  {
    id: 'fmt-american',
    name: 'American',
    code: 'AMR',
    seatsPerTable: 4,
    description: 'NMJL card-based rules with Charleston pass.',
    isActive: true,
  },
  {
    id: 'fmt-singaporean',
    name: 'Singaporean',
    code: 'SGP',
    seatsPerTable: 4,
    description: '4-player Singapore style with animal & flower tiles.',
    isActive: true,
  },
  {
    id: 'fmt-hongkong',
    name: 'Hong Kong',
    code: 'HKG',
    seatsPerTable: 4,
    description: 'Classic Hong Kong Old Style (3-fan minimum).',
    isActive: true,
  },
];

export const INITIAL_GAME_LEVELS: GameLevelConfig[] = [
  {
    id: 'lvl-beginner',
    name: 'Beginner',
    description: 'New players learning tile sets and basic scoring.',
    badgeTone: 'success',
    isActive: true,
  },
  {
    id: 'lvl-intermediate',
    name: 'Intermediate',
    description: 'Comfortable with standard rules and moderate pace.',
    badgeTone: 'info',
    isActive: true,
  },
  {
    id: 'lvl-advanced',
    name: 'Advanced',
    description: 'Fast-paced competitive tables and full scoring.',
    badgeTone: 'accent',
    isActive: true,
  },
];
