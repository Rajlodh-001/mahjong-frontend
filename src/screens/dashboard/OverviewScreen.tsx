import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, ErrorBoundary, PageHeader } from '@/components';
import { OVERVIEW_SUMMARY_CARDS } from '@/utils/data/dashboard/overview/summaryCards';

const RevenueOccupancyChart = lazy(
  () => import('@/modules/analytics/components/RevenueOccupancyChart'),
);

export default function OverviewScreen() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        subtitle="Today's parlor occupancy, bookings, revenue, and table status."
        actions={
          <Button onClick={() => navigate('/bookings')}>+ New Booking</Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {OVERVIEW_SUMMARY_CARDS.map((card) => (
          <Card key={card.id}>
            <p className="typo-caption">{card.label}</p>
            <p className="typo-h1 mt-1">{card.value}</p>
            <div className="mt-2">
              <Badge tone={card.badgeTone}>{card.badgeText}</Badge>
            </div>
          </Card>
        ))}
      </div>

      <ErrorBoundary level="widget">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="typo-h3">Weekly Revenue &amp; Capacity</h2>
              <p className="typo-caption">
                Lazy-loaded ApexCharts synced with Light/Dark mode
              </p>
            </div>
            <Badge tone="primary">Live Demo Data</Badge>
          </div>
          <Suspense
            fallback={
              <div className="h-[280px] animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
            }
          >
            <RevenueOccupancyChart />
          </Suspense>
        </Card>
      </ErrorBoundary>
    </div>
  );
}
