import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  INITIAL_PARLOR_TABLES,
  PLAYING_AREAS,
  PREDEFINED_SLOTS,
  type ParlorTable,
  type PlayingArea,
  type PlayingAreaId,
  type TimeSlot,
} from '@/utils/data/tables/inventory/tablesInventory';

export interface ManagedTimeSlot extends TimeSlot {
  isActive: boolean;
  turnaroundMins: number;
}

interface TablesState {
  selectedSlotId: string;
  selectedArea: PlayingAreaId | 'all';
  selectedTableId: string | null;
  areas: PlayingArea[];
  slots: ManagedTimeSlot[];
  tables: ParlorTable[];
}

const initialState: TablesState = {
  selectedSlotId: 'slot-2',
  selectedArea: 'all',
  selectedTableId: null,
  areas: PLAYING_AREAS,
  slots: PREDEFINED_SLOTS.map((s) => ({
    ...s,
    isActive: true,
    turnaroundMins: 30,
  })),
  tables: INITIAL_PARLOR_TABLES,
};

const tablesSlice = createSlice({
  name: 'tables',
  initialState,
  reducers: {
    setSelectedSlotId(state, action: PayloadAction<string>) {
      state.selectedSlotId = action.payload;
    },
    setSelectedArea(state, action: PayloadAction<PlayingAreaId | 'all'>) {
      state.selectedArea = action.payload;
    },
    toggleSlotActive(state, action: PayloadAction<string>) {
      const slot = state.slots.find((s) => s.id === action.payload);
      if (slot) slot.isActive = !slot.isActive;
    },
    addTimeSlot(
      state,
      action: PayloadAction<{
        label: string;
        start: string;
        end: string;
        turnaroundMins: number;
      }>,
    ) {
      const id = `slot-${Date.now()}`;
      state.slots.push({
        id,
        label: `${action.payload.label.trim()} (${action.payload.start} – ${action.payload.end})`,
        start: action.payload.start,
        end: action.payload.end,
        turnaroundMins: action.payload.turnaroundMins,
        isActive: true,
      });
    },
    updateSlotConfig(
      state,
      action: PayloadAction<{
        id: string;
        label: string;
        start: string;
        end: string;
        turnaroundMins: number;
      }>,
    ) {
      const slot = state.slots.find((s) => s.id === action.payload.id);
      if (!slot) return;
      slot.label = action.payload.label;
      slot.start = action.payload.start;
      slot.end = action.payload.end;
      slot.turnaroundMins = action.payload.turnaroundMins;
    },
    selectTable(state, action: PayloadAction<string | null>) {
      state.selectedTableId = action.payload;
    },
    createPlayingArea(state, action: PayloadAction<{ name: string }>) {
      const trimmed = action.payload.name.trim();
      if (!trimmed) return;
      const slug =
        trimmed
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || `area-${Date.now()}`;
      if (state.areas.some((a) => a.id === slug)) return;
      state.areas.push({ id: slug, name: trimmed });
      state.selectedArea = slug;
    },
    createParlorTable(
      state,
      action: PayloadAction<{
        name: string;
        areaId: string;
        format: ParlorTable['format'];
      }>,
    ) {
      const area = state.areas.find((a) => a.id === action.payload.areaId);
      if (!area) return;
      const id = `tbl-${Date.now()}`;
      state.tables.push({
        id,
        name: action.payload.name.trim(),
        areaId: area.id,
        areaName: area.name,
        format: action.payload.format,
        slotId: state.selectedSlotId,
        seats: [
          { id: `${id}-s1`, seatNumber: 1, wind: 'East', status: 'free' },
          { id: `${id}-s2`, seatNumber: 2, wind: 'South', status: 'free' },
          { id: `${id}-s3`, seatNumber: 3, wind: 'West', status: 'free' },
          { id: `${id}-s4`, seatNumber: 4, wind: 'North', status: 'free' },
        ],
      });
    },
    updateParlorTable(
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        areaId: string;
        format: ParlorTable['format'];
      }>,
    ) {
      const table = state.tables.find((t) => t.id === action.payload.id);
      const area = state.areas.find((a) => a.id === action.payload.areaId);
      if (!table || !area) return;
      table.name = action.payload.name.trim();
      table.areaId = area.id;
      table.areaName = area.name;
      table.format = action.payload.format;
    },
    toggleMaintenanceBlock(
      state,
      action: PayloadAction<{ tableId: string; reason?: string }>,
    ) {
      const table = state.tables.find((t) => t.id === action.payload.tableId);
      if (!table) return;

      const isBlocked = table.bookingType === 'maintenance';
      if (isBlocked) {
        table.bookingType = undefined;
        table.maintenanceReason = undefined;
        table.seats.forEach((s) => {
          s.status = 'free';
          s.playerName = undefined;
        });
      } else {
        table.bookingType = 'maintenance';
        table.bookingRef = undefined;
        table.maintenanceReason =
          action.payload.reason || 'Staff turnaround / maintenance block';
        table.seats.forEach((s) => {
          s.status = 'blocked';
          s.playerName = undefined;
        });
      }
    },
    allotBookingToTable(
      state,
      action: PayloadAction<{
        tableId: string;
        bookingRef: string;
        playerName: string;
        mode: 'private' | 'open';
        seatNumbers: Array<1 | 2 | 3 | 4>;
        format?: ParlorTable['format'];
        skillLevel?: ParlorTable['skillLevel'];
      }>,
    ) {
      const table = state.tables.find((t) => t.id === action.payload.tableId);
      if (!table || table.bookingType === 'maintenance') return;

      const freeSeatNums = new Set(
        table.seats.filter((s) => s.status === 'free').map((s) => s.seatNumber),
      );
      const isFirstBooking = freeSeatNums.size === table.seats.length;
      if (isFirstBooking) {
        if (action.payload.format) table.format = action.payload.format;
        if (action.payload.skillLevel) {
          table.skillLevel = action.payload.skillLevel;
        }
      }
      const isVip =
        table.areaId === 'vip-suite' ||
        table.name.toLowerCase().includes('vip');
      const effectiveMode = isVip ? 'private' : action.payload.mode;

      if (effectiveMode === 'private') {
        if (freeSeatNums.size < 4) return;
        table.bookingRef = action.payload.bookingRef;
        table.bookingType = 'private';
        table.maintenanceReason = undefined;
        table.seats.forEach((s, idx) => {
          s.status = 'booked';
          s.playerName =
            idx === 0 ? action.payload.playerName : `Guest ${idx + 1}`;
        });
        return;
      }

      // Host or Join open table on selected free seat positions
      if (table.bookingType === 'private') return;
      const requested = action.payload.seatNumbers.filter((n) =>
        freeSeatNums.has(n),
      );
      if (requested.length === 0) return;

      table.bookingType = 'open';
      table.bookingRef = table.bookingRef || action.payload.bookingRef;
      table.maintenanceReason = undefined;

      requested.forEach((seatNum, idx) => {
        const seat = table.seats.find((s) => s.seatNumber === seatNum);
        if (!seat) return;
        seat.status = 'booked';
        seat.playerName =
          idx === 0
            ? action.payload.playerName
            : `${action.payload.playerName} +${idx}`;
      });
    },
  },
});

export const {
  setSelectedSlotId,
  setSelectedArea,
  selectTable,
  toggleSlotActive,
  addTimeSlot,
  updateSlotConfig,
  createPlayingArea,
  createParlorTable,
  updateParlorTable,
  toggleMaintenanceBlock,
  allotBookingToTable,
} = tablesSlice.actions;
export const tablesReducer = tablesSlice.reducer;
