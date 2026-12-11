import { Suspense, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { openBookingModal } from '@/modules/bookings/store/bookingsSlice';
import {
  ErrorBoundary,
  PageSkeleton,
  Sidebar,
  ThemeToggle,
} from '@/components';
import { DUMMY_NAVBAR_CONTEXT } from '@/utils/data/global/layout/navbarContext';
import { PageEntrance, SlideUpItem } from '@/components/animation/PageEntrance';

export function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return (
    <div className="flex min-h-screen gap-4 bg-[var(--bg-canvas)] p-3 text-[var(--text-primary)]">
      {/* Collapsible Glassmorphic Sidebar */}
      <div className="hidden md:sticky md:top-3 md:block md:h-[calc(100vh-1.5rem)] md:self-start">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onQuickAction={() => {
            navigate('/management/bookings');
            dispatch(openBookingModal());
          }}
        />
      </div>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <PageEntrance>
        <SlideUpItem delay={0.3}>
        <header className="glass-card card-gradient flex h-[var(--topbar-height)] items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-3">
            <span className="typo-label">
              {DUMMY_NAVBAR_CONTEXT.organizationName}
            </span>
            <span className="typo-caption">/</span>
            <span className="typo-caption">
              {DUMMY_NAVBAR_CONTEXT.storeName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        </SlideUpItem>
        </PageEntrance>

        {/* Single-Page Outlet with Screen-Level Error & Lazy Suspense */}
        <main className="mx-auto w-full max-w-[var(--content-max-width)] flex-1 py-6 px-2">
          <ErrorBoundary level="screen">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
