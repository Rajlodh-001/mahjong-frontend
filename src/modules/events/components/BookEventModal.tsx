import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Dropdown, FormField, Input, Modal } from '@/components';
import type { ParlorEvent } from '@/utils/data/events/list/eventsData';

interface BookEventModalProps {
  open: boolean;
  events: ParlorEvent[];
  defaultEventId?: string;
  onClose: () => void;
  onBook: (payload: {
    eventId: string;
    attendeeName: string;
    phone?: string;
    tickets: number;
  }) => void;
}

export function BookEventModal({
  open,
  events,
  defaultEventId,
  onClose,
  onBook,
}: BookEventModalProps) {
  const [eventId, setEventId] = useState(defaultEventId || events[0]?.id || '');
  const [attendeeName, setAttendeeName] = useState('');
  const [phone, setPhone] = useState('');
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    if (!open) return;
    setEventId(defaultEventId || events[0]?.id || '');
  }, [open, defaultEventId, events]);

  const activeEvent = events.find((e) => e.id === eventId) ?? events[0];
  const remaining = activeEvent ? activeEvent.capacity - activeEvent.sold : 0;

  const handleSubmit = () => {
    if (!activeEvent) {
      toast.error('No published event with available seats');
      return;
    }
    if (!attendeeName.trim()) {
      toast.error('Attendee name is required');
      return;
    }
    onBook({
      eventId: activeEvent.id,
      attendeeName: attendeeName.trim(),
      phone: phone.trim() || undefined,
      tickets: Math.min(Math.max(1, tickets), Math.max(1, remaining)),
    });
    setAttendeeName('');
    setPhone('');
    setTickets(1);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Book Event Tickets"
      subtitle="Reserve tickets for a published workshop, social, or tournament."
    >
      <div className="space-y-4">
        <FormField label="Select Event" required>
          <Dropdown
            fullWidth
            searchable
            value={activeEvent?.id ?? ''}
            onChange={setEventId}
            placeholder="No published events available"
            options={events.map((ev) => ({
              label: `${ev.title} (₹${ev.priceInr} • ${ev.capacity - ev.sold} left)`,
              value: ev.id,
              description: ev.dateLabel,
            }))}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Attendee Name" required>
            <Input
              type="text"
              placeholder="Full name"
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
            />
          </FormField>
          <FormField label="Phone Number">
            <Input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Number of Tickets">
          <Input
            type="number"
            min={1}
            max={Math.max(1, remaining)}
            value={tickets}
            onChange={(e) => setTickets(Number(e.target.value) || 1)}
          />
        </FormField>

        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs">
          <span>Total Amount</span>
          <span className="font-semibold text-[var(--color-primary)]">
            ₹{(activeEvent?.priceInr ?? 0) * tickets}
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            Confirm Ticket Booking
          </Button>
        </div>
      </div>
    </Modal>
  );
}
