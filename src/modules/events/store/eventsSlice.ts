import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  INITIAL_EVENTS,
  type EventStatus,
  type ParlorEvent,
} from '@/utils/data/events/list/eventsData';

export interface EventBookingRecord {
  id: string;
  ticketRef: string;
  eventId: string;
  eventTitle: string;
  attendeeName: string;
  phone?: string;
  tickets: number;
  amountInr: number;
  paymentStatus: 'Successful' | 'Pending';
  bookedAt: string;
}

const INITIAL_EVENT_BOOKINGS: EventBookingRecord[] = INITIAL_EVENTS.flatMap(
  (ev) =>
    ev.attendees.map((a) => ({
      id: `eb-${a.id}`,
      ticketRef: a.ticketRef,
      eventId: ev.id,
      eventTitle: ev.title,
      attendeeName: a.name,
      tickets: a.tickets,
      amountInr: a.tickets * ev.priceInr,
      paymentStatus: 'Successful' as const,
      bookedAt: ev.dateLabel,
    })),
);

interface EventsState {
  events: ParlorEvent[];
  bookings: EventBookingRecord[];
}

const initialState: EventsState = {
  events: INITIAL_EVENTS,
  bookings: INITIAL_EVENT_BOOKINGS,
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    createEvent(
      state,
      action: PayloadAction<{
        title: string;
        category: ParlorEvent['category'];
        dateLabel: string;
        priceInr: number;
        capacity: number;
        status: EventStatus;
        tableNames?: string[];
      }>,
    ) {
      state.events.unshift({
        id: `ev-${Date.now()}`,
        title: action.payload.title.trim(),
        category: action.payload.category,
        dateLabel: action.payload.dateLabel,
        priceInr: action.payload.priceInr,
        capacity: action.payload.capacity,
        sold: 0,
        status: action.payload.status,
        tableNames: action.payload.tableNames,
        attendees: [],
      });
    },
    updateEventStatus(
      state,
      action: PayloadAction<{ id: string; status: EventStatus }>,
    ) {
      const target = state.events.find((e) => e.id === action.payload.id);
      if (target) target.status = action.payload.status;
    },
    bookEventTickets(
      state,
      action: PayloadAction<{
        eventId: string;
        attendeeName: string;
        phone?: string;
        tickets: number;
      }>,
    ) {
      const ev = state.events.find((e) => e.id === action.payload.eventId);
      if (!ev) return;
      const qty = Math.min(
        Math.max(1, action.payload.tickets),
        Math.max(0, ev.capacity - ev.sold),
      );
      if (qty <= 0) return;
      const ticketRef = `EVT-${9050 + state.bookings.length}`;
      ev.sold += qty;
      ev.attendees.unshift({
        id: `att-${Date.now()}`,
        name: action.payload.attendeeName.trim(),
        ticketRef,
        tickets: qty,
        checkedIn: false,
      });
      state.bookings.unshift({
        id: `eb-${Date.now()}`,
        ticketRef,
        eventId: ev.id,
        eventTitle: ev.title,
        attendeeName: action.payload.attendeeName.trim(),
        phone: action.payload.phone?.trim() || undefined,
        tickets: qty,
        amountInr: qty * ev.priceInr,
        paymentStatus: 'Successful',
        bookedAt: 'Just now',
      });
    },
  },
});

export const { createEvent, updateEventStatus, bookEventTickets } =
  eventsSlice.actions;
export const eventsReducer = eventsSlice.reducer;
