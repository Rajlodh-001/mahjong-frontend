import { Clock, Edit2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components';
import {
  getSlotById,
  type ParlorTable,
  type SeatStatus,
  type TimeSlot,
} from '@/utils/data/tables/inventory/tablesInventory';
import { PageEntrance, SlideUpItem } from '@/components/animation/PageEntrance';

interface CinemaSeatMapProps {
  tables: ParlorTable[];
  slots?: TimeSlot[];
  onSelectTable: (tableId: string) => void;
  onEditTable?: (table: ParlorTable) => void;
}

const seatStyles: Record<SeatStatus, string> = {
  free: 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]',
  booked:
    'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  held: 'border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--color-warning)]',
  blocked:
    'border-[var(--border-strong)] bg-[#ffd1d3] dark:bg-[#ffd1d3]/50 text-[var(--text-muted)]',
};

export function CinemaSeatMap({
  tables,
  slots,
  onSelectTable,
  onEditTable,
}: CinemaSeatMapProps) {
  return (
    <PageEntrance>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tables.map((table, index) => {
        const freeCount = table.seats.filter((s) => s.status === 'free').length;
        const slot =
          slots?.find(({ id }) => id === table.slotId) ??
          getSlotById(table.slotId);
        const isVip =
          table.isVip ??
          (table.areaId === 'vip-suite' ||
            table.name.toLowerCase().includes('vip'));
        return (
          <SlideUpItem key={table.id} delay={0.5 + index * 0.1}>
          <Card
            key={table.id}
            className={`cursor-pointer transition-all ${
              isVip
                ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)]/35 hover:border-[var(--color-accent)]'
                : 'hover:border-[var(--color-primary)]'
            }`}
          >
            <div onClick={() => onSelectTable(table.id)} className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="typo-h3">{table.name}</h3>
                    {isVip && <Badge tone="accent">VIP</Badge>}
                    <Badge tone={isVip ? 'neutral' : 'hongKong'}>
                      {table.format}
                    </Badge>
                  </div>
                  <p className="typo-caption mt-0.5 flex items-center gap-1.5">
                    <span>{table.areaName}</span>
                    {slot && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {slot.start}–{slot.end}
                        </span>
                      </>
                    )}
                    {table.bookingRef ? ` • ${table.bookingRef}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge
                    tone={
                      table.bookingType === 'maintenance'
                        ? 'danger'
                        : freeCount === 0
                          ? 'primary'
                          : 'success'
                    }
                  >
                    {table.bookingType === 'maintenance'
                      ? 'Blocked'
                      : `${freeCount}/${table.seats.length} Free`}
                  </Badge>
                  {onEditTable && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Edit ${table.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTable(table);
                      }}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Cinema-style 4-seat Mahjong table visual */}
              <div className="relative mx-auto flex h-36 w-full max-w-[230px] items-center justify-center">
                {/* Center Table Surface */}
                <div
                  className={`flex h-16 w-28 items-center justify-center rounded-[var(--radius-md)] border text-xs font-medium ${
                    isVip
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] font-semibold text-[var(--color-accent)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  {table.bookingType === 'maintenance' ? 'MAINT' : table.name}
                </div>

                {/* North, South, West, East Seats */}
                {table.seats.map((seat) => {
                  const pos =
                    seat.wind === 'North'
                      ? 'top-0 left-1/2 -translate-x-1/2'
                      : seat.wind === 'South'
                        ? 'bottom-0 left-1/2 -translate-x-1/2'
                        : seat.wind === 'West'
                          ? 'left-0 top-1/2 -translate-y-1/2'
                          : 'right-0 top-1/2 -translate-y-1/2';

                  return (
                    <div
                      key={seat.id}
                      title={`${seat.wind}: ${seat.playerName ?? seat.status}`}
                      className={`absolute ${pos} flex h-8 w-14 flex-col items-center justify-center rounded-[var(--radius-sm)] border text-[10px] font-semibold ${seatStyles[seat.status]}`}
                    >
                      <span>{seat.wind[0]}</span>
                      <span className="truncate max-w-[48px] text-[9px] font-normal">
                        {seat.playerName ?? seat.status}
                      </span>
                    </div>
                  );
                })}
              </div>

              {table.maintenanceReason && (
                <p className="typo-caption rounded-[var(--radius-sm)] bg-[var(--bg-muted)] px-2.5 py-1.5">
                  {table.maintenanceReason}
                </p>
              )}
            </div>
          </Card>
          </SlideUpItem>
        );
      })}
    </div>
    </PageEntrance>
  );
}
