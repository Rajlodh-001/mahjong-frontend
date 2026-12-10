export interface ReportRow {
  id: string;
  date: string;
  bookings: number;
  revenueInr: number;
  collectionsInr: number;
  refundsInr: number;
  cancellations: number;
  occupancyPct: number;
}

export const REPORT_ROWS: ReportRow[] = [
  {
    id: 'r-1',
    date: '2026-12-01',
    bookings: 18,
    revenueInr: 34200,
    collectionsInr: 32000,
    refundsInr: 1200,
    cancellations: 1,
    occupancyPct: 72,
  },
  {
    id: 'r-2',
    date: '2026-12-02',
    bookings: 22,
    revenueInr: 41800,
    collectionsInr: 41800,
    refundsInr: 0,
    cancellations: 0,
    occupancyPct: 84,
  },
  {
    id: 'r-3',
    date: '2026-12-03',
    bookings: 16,
    revenueInr: 28900,
    collectionsInr: 26500,
    refundsInr: 2400,
    cancellations: 2,
    occupancyPct: 65,
  },
  {
    id: 'r-4',
    date: '2026-12-04',
    bookings: 24,
    revenueInr: 46400,
    collectionsInr: 45200,
    refundsInr: 600,
    cancellations: 1,
    occupancyPct: 90,
  },
];
