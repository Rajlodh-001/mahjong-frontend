export interface OverviewSummaryCard {
  id: string;
  label: string;
  value: string;
  badgeText: string;
  badgeTone: 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'primary';
}

export const OVERVIEW_SUMMARY_CARDS: OverviewSummaryCard[] = [
  {
    id: 'active-tables',
    label: 'Active Tables',
    value: '8 / 12',
    badgeText: '67% Occupied',
    badgeTone: 'success',
  },
  {
    id: 'todays-bookings',
    label: "Today's Bookings",
    value: '24',
    badgeText: '4 Upcoming',
    badgeTone: 'info',
  },
  {
    id: 'pending-check-ins',
    label: 'Pending Check-ins',
    value: '3',
    badgeText: 'Next in 15m',
    badgeTone: 'warning',
  },
];
