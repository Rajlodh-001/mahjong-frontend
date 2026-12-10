import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  INITIAL_BOOKINGS,
  INITIAL_WAITLIST,
  type BookingFlowType,
  type BookingRecord,
  type MahjongFormat,
  type SkillLevel,
  type WaitlistEntry,
} from '@/utils/data/bookings/list/bookingsData';

interface BookingsState {
  records: BookingRecord[];
  waitlist: WaitlistEntry[];
  filterFormat: MahjongFormat | 'All';
  filterSkill: SkillLevel | 'All';
  modalOpen: boolean;
}

const initialState: BookingsState = {
  records: INITIAL_BOOKINGS,
  waitlist: INITIAL_WAITLIST,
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
    setFormatFilter(state, action: PayloadAction<MahjongFormat | 'All'>) {
      state.filterFormat = action.payload;
    },
    setSkillFilter(state, action: PayloadAction<SkillLevel | 'All'>) {
      state.filterSkill = action.payload;
    },
    createBooking(
      state,
      action: PayloadAction<{
        flow: BookingFlowType;
        hostName: string;
        customerPhone?: string;
        format: MahjongFormat;
        skill: SkillLevel;
        slotLabel: string;
        tableName?: string;
        seatsBooked?: number;
        seatNumbers?: number[];
        openSeats?: number;
        paymentMode?: 'pay_now' | 'pay_later' | 'upi_link';
        paymentMethod?: 'UPI' | 'NetBanking' | 'Card' | 'Cash' | 'Wallet';
        paymentRef?: string;
      }>,
    ) {
      const {
        flow,
        hostName,
        format,
        skill,
        slotLabel,
        tableName,
        seatsBooked: explicitSeats,
        seatNumbers: explicitSeatNumbers,
        openSeats = 2,
        paymentMode = 'pay_now',
        paymentMethod = 'UPI',
        paymentRef,
      } = action.payload;
      const nextNum = 1046 + state.records.length;
      const ref = `BK-${nextNum}`;
      const seatsBooked =
        explicitSeats ??
        (flow === 'private' ? 4 : Math.max(1, 4 - openSeats));
      const seatNumbers =
        explicitSeatNumbers ??
        Array.from({ length: seatsBooked }, (_, i) => i + 1);

      state.records.unshift({
        id: `b-${Date.now()}`,
        ref,
        flow,
        hostName,
        format,
        skill,
        slotLabel,
        tableName: tableName || 'Auto-Allotted',
        seatsBooked,
        seatNumbers,
        maxSeats: 4,
        amountInr: seatsBooked * 600,
        paymentStatus: paymentMode === 'pay_now' ? 'Successful' : 'Pending',
        paymentMode,
        paymentMethod: paymentMode === 'pay_now' ? paymentMethod : undefined,
        paymentRef: paymentRef?.trim() || undefined,
        status: 'Confirmed',
        whatsappInviteUrl:
          flow === 'open_host'
            ? `https://wa.me/?text=${encodeURIComponent(
                `Join my ${format} Mahjong table (${ref}) for ${slotLabel}!`,
              )}`
            : undefined,
      });
    },
    joinOpenTable(
      state,
      action: PayloadAction<{ bookingId: string; seatsToReserve: number }>,
    ) {
      const target = state.records.find(
        (r) => r.id === action.payload.bookingId,
      );
      if (!target) return;
      const available = target.maxSeats - target.seatsBooked;
      if (available < action.payload.seatsToReserve) return;
      const taken = new Set(
        target.seatNumbers ??
          Array.from({ length: target.seatsBooked }, (_, i) => i + 1),
      );
      const nextSeats = Array.from({ length: target.maxSeats }, (_, i) => i + 1)
        .filter((n) => !taken.has(n))
        .slice(0, action.payload.seatsToReserve);
      target.seatNumbers = [...taken, ...nextSeats];
      target.seatsBooked += action.payload.seatsToReserve;
      target.amountInr += action.payload.seatsToReserve * 600;
    },
    recordBookingPayment(
      state,
      action: PayloadAction<{
        bookingId: string;
        paymentMethod: 'UPI' | 'NetBanking' | 'Card' | 'Cash' | 'Wallet';
        paymentRef?: string;
      }>,
    ) {
      const target = state.records.find(
        (r) => r.id === action.payload.bookingId,
      );
      if (!target) return;
      target.paymentStatus = 'Successful';
      target.paymentMethod = action.payload.paymentMethod;
      target.paymentRef = action.payload.paymentRef?.trim() || undefined;
    },
    addToWaitlist(
      state,
      action: PayloadAction<Omit<WaitlistEntry, 'id' | 'requestedAt'>>,
    ) {
      state.waitlist.unshift({
        ...action.payload,
        id: `wl-${Date.now()}`,
        requestedAt: 'Just now',
      });
    },
  },
});

export const {
  openBookingModal,
  closeBookingModal,
  setFormatFilter,
  setSkillFilter,
  createBooking,
  joinOpenTable,
  recordBookingPayment,
  addToWaitlist,
} = bookingsSlice.actions;
export const bookingsReducer = bookingsSlice.reducer;
