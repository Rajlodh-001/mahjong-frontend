export type EventStatus = 'Published' | 'Draft' | 'Cancelled';

export interface EventAttendee {
  id: string;
  name: string;
  ticketRef: string;
  tickets: number;
  checkedIn: boolean;
}

export interface ParlorEvent {
  id: string;
  title: string;
  category: 'Workshop' | 'Tournament' | 'Social';
  dateLabel: string;
  priceInr: number;
  capacity: number;
  sold: number;
  status: EventStatus;
  tableNames?: string[];
  attendees: EventAttendee[];
}

export const INITIAL_EVENTS: ParlorEvent[] = [
  {
    id: 'ev-1',
    title: 'Beginner Hong Kong Mahjong Workshop',
    category: 'Workshop',
    dateLabel: 'Sat, 12 Dec • 10:00 AM',
    priceInr: 799,
    capacity: 24,
    sold: 18,
    status: 'Published',
    attendees: [
      { id: 'a-1', name: 'Priya Nair', ticketRef: 'EVT-9012', tickets: 2, checkedIn: true },
      { id: 'a-2', name: 'Karan Mehta', ticketRef: 'EVT-9015', tickets: 1, checkedIn: false },
    ],
  },
  {
    id: 'ev-2',
    title: 'Sunday Singaporean Rules Meetup',
    category: 'Social',
    dateLabel: 'Sun, 13 Dec • 04:00 PM',
    priceInr: 599,
    capacity: 32,
    sold: 20,
    status: 'Published',
    attendees: [
      { id: 'a-3', name: 'Mei Tan', ticketRef: 'EVT-9040', tickets: 1, checkedIn: false },
    ],
  },
  {
    id: 'ev-3',
    title: 'New Year American Mahjong Cup',
    category: 'Tournament',
    dateLabel: 'Sat, 26 Dec • 01:00 PM',
    priceInr: 1499,
    capacity: 40,
    sold: 0,
    status: 'Draft',
    attendees: [],
  },
];
