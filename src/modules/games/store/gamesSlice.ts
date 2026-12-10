import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  INITIAL_GAME_FORMATS,
  INITIAL_GAME_LEVELS,
  type GameFormatConfig,
  type GameLevelConfig,
} from '@/utils/data/games/config/gamesData';
import type { DataTableBadgeTone } from '@/components';

interface GamesState {
  formats: GameFormatConfig[];
  levels: GameLevelConfig[];
}

const initialState: GamesState = {
  formats: INITIAL_GAME_FORMATS,
  levels: INITIAL_GAME_LEVELS,
};

const gamesSlice = createSlice({
  name: 'games',
  initialState,
  reducers: {
    addGameFormat(
      state,
      action: PayloadAction<{
        name: string;
        code: string;
        seatsPerTable: number;
        description: string;
      }>,
    ) {
      state.formats.push({
        id: `fmt-${Date.now()}`,
        name: action.payload.name.trim(),
        code: action.payload.code.trim().toUpperCase(),
        seatsPerTable: action.payload.seatsPerTable || 4,
        description: action.payload.description.trim(),
        isActive: true,
      });
    },
    updateGameFormat(
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        code: string;
        seatsPerTable: number;
        description: string;
      }>,
    ) {
      const target = state.formats.find((f) => f.id === action.payload.id);
      if (!target) return;
      target.name = action.payload.name.trim();
      target.code = action.payload.code.trim().toUpperCase();
      target.seatsPerTable = action.payload.seatsPerTable || 4;
      target.description = action.payload.description.trim();
    },
    toggleGameFormat(state, action: PayloadAction<string>) {
      const target = state.formats.find((f) => f.id === action.payload);
      if (target) target.isActive = !target.isActive;
    },
    addGameLevel(
      state,
      action: PayloadAction<{
        name: string;
        description: string;
        badgeTone: DataTableBadgeTone;
      }>,
    ) {
      state.levels.push({
        id: `lvl-${Date.now()}`,
        name: action.payload.name.trim(),
        description: action.payload.description.trim(),
        badgeTone: action.payload.badgeTone,
        isActive: true,
      });
    },
    updateGameLevel(
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        description: string;
        badgeTone: DataTableBadgeTone;
      }>,
    ) {
      const target = state.levels.find((l) => l.id === action.payload.id);
      if (!target) return;
      target.name = action.payload.name.trim();
      target.description = action.payload.description.trim();
      target.badgeTone = action.payload.badgeTone;
    },
    toggleGameLevel(state, action: PayloadAction<string>) {
      const target = state.levels.find((l) => l.id === action.payload);
      if (target) target.isActive = !target.isActive;
    },
  },
});

export const {
  addGameFormat,
  updateGameFormat,
  toggleGameFormat,
  addGameLevel,
  updateGameLevel,
  toggleGameLevel,
} = gamesSlice.actions;
export const gamesReducer = gamesSlice.reducer;
