import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
interface BookingsState {
  filterFormat: string;
  filterSkill: string;
  modalOpen: boolean;
}

const initialState: BookingsState = {
  filterFormat: 'All',
  filterSkill: 'All',
  modalOpen: false,
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    openBookingModal(state) {
      state.modalOpen = true;
    },
    closeBookingModal(state) {
      state.modalOpen = false;
    },
    setFormatFilter(state, action: PayloadAction<string>) {
      state.filterFormat = action.payload;
    },
    setSkillFilter(state, action: PayloadAction<string>) {
      state.filterSkill = action.payload;
    },
  },
});

export const {
  openBookingModal,
  closeBookingModal,
  setFormatFilter,
  setSkillFilter,
} = bookingsSlice.actions;
export const bookingsReducer = bookingsSlice.reducer;
