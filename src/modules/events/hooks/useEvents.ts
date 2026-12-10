import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { EventStatus, ParlorEvent } from '@/utils/data/events/list/eventsData';
import {
  bookEventTickets,
  createEvent,
  updateEventStatus,
} from '../store/eventsSlice';

export function useEvents() {
  const dispatch = useAppDispatch();
  const { events, bookings } = useAppSelector((state) => state.events);
  const [selectedEvent, setSelectedEvent] = useState<ParlorEvent | null>(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookingEventId, setBookingEventId] = useState<string>('');

  const publishedEvents = useMemo(
    () => events.filter((e) => e.status === 'Published' && e.sold < e.capacity),
    [events],
  );

  const openBookModal = (eventId?: string) => {
    setBookingEventId(eventId || publishedEvents[0]?.id || '');
    setBookModalOpen(true);
  };

  const closeBookModal = () => setBookModalOpen(false);

  const setStatus = (id: string, status: EventStatus) => {
    dispatch(updateEventStatus({ id, status }));
    toast.success(`Event marked as ${status}`);
  };

  const submitCreateEvent = (payload: {
    title: string;
    category: ParlorEvent['category'];
    dateLabel: string;
    priceInr: number;
    capacity: number;
    status: EventStatus;
    tableNames?: string[];
  }) => {
    dispatch(createEvent(payload));
    toast.success(
      payload.status === 'Published'
        ? 'Event created & published'
        : 'Event draft saved',
    );
  };

  const submitBookEvent = (payload: {
    eventId: string;
    attendeeName: string;
    phone?: string;
    tickets: number;
  }) => {
    dispatch(bookEventTickets(payload));
    toast.success(`Booked ${payload.tickets} ticket(s)`);
    setBookModalOpen(false);
  };

  return {
    events,
    publishedEvents,
    bookings,
    selectedEvent,
    setSelectedEvent,
    bookModalOpen,
    bookingEventId,
    openBookModal,
    closeBookModal,
    setStatus,
    submitCreateEvent,
    submitBookEvent,
  };
}
