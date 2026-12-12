import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge, Button, Drawer, FormField } from '@/components';
import { type ParlorTable } from '@/utils/data/tables/inventory/tablesInventory';

interface TableAllotmentDrawerProps {
  table: ParlorTable | null;
  activeSlot?: { label: string; start: string; end: string };
  onClose: () => void;
  onToggleMaintenance: (tableId: string, reason?: string) => void;
  onAllotTable: (payload: {
    tableId: string;
    bookingRef: string;
    playerName: string;
    mode: 'private' | 'open';
    seatNumbers: Array<1 | 2 | 3 | 4>;
    format?: ParlorTable['format'];
    skillLevel?: ParlorTable['skillLevel'];
  }) => void;
}

export function TableAllotmentDrawer(props: TableAllotmentDrawerProps) {
  const { table } = props;
  if (!table) return null;
  return (
    <TableAllotmentContent
      key={`${table.id}:${table.slotId}`}
      {...props}
      table={table}
    />
  );
}

function TableAllotmentContent({
  table,
  activeSlot,
  onClose,
  onToggleMaintenance,
  onAllotTable,
}: TableAllotmentDrawerProps & { table: ParlorTable }) {
  const isVip =
    table.isVip ??
    (table.areaId === 'vip-suite' || table.name.toLowerCase().includes('vip'));
  const [reason, setReason] = useState('Turnaround & tile sanitization');
  const [bookingRef, setBookingRef] = useState(table.bookingRef ?? '');
  const [playerName, setPlayerName] = useState('Walk-in Player');
  const [mode, setMode] = useState<'private' | 'open'>(() =>
    table.bookingType === 'open' ? 'open' : 'private',
  );
  const [selectedSeats, setSelectedSeats] = useState<Array<1 | 2 | 3 | 4>>(
    () => {
      const firstFree = table.seats.find((seat) => seat.status === 'free');
      return firstFree ? [firstFree.seatNumber] : [];
    },
  );
  const [format, setFormat] = useState(
    table.format === '—' ? 'Hong Kong' : table.format,
  );
  const [skillLevel, setSkillLevel] = useState(
    table.skillLevel ?? 'Intermediate',
  );

  const isMaintenance = table?.bookingType === 'maintenance';
  const isPrivate = table?.bookingType === 'private';
  const freeSeats = table?.seats.filter((s) => s.status === 'free') ?? [];
  const allFree = freeSeats.length === table.seats.length;
  const isFull = freeSeats.length === 0;

  const toggleSeatSelection = (seatNum: 1 | 2 | 3 | 4) => {
    setSelectedSeats((prev) =>
      prev.includes(seatNum)
        ? prev.filter((n) => n !== seatNum)
        : [...prev, seatNum],
    );
  };

  const handleConfirmAllotment = () => {
    if (!table) return;
    const effectiveMode = isVip ? 'private' : allFree ? mode : 'open';
    const availableSelection = selectedSeats.filter((number) =>
      freeSeats.some((seat) => seat.seatNumber === number),
    );
    if (effectiveMode === 'open' && availableSelection.length === 0) {
      toast.error('Select at least 1 free seat position');
      return;
    }
    if (!playerName.trim()) {
      toast.error('Player / group name is required');
      return;
    }
    onAllotTable({
      tableId: table.id,
      bookingRef: bookingRef.trim(),
      playerName: playerName.trim(),
      mode: effectiveMode,
      seatNumbers:
        effectiveMode === 'private'
          ? freeSeats.map((seat) => seat.seatNumber)
          : availableSelection,
      format: allFree ? format : table.format,
      skillLevel: allFree ? skillLevel : (table.skillLevel ?? 'Intermediate'),
    });
    onClose();
  };

  return (
    <Drawer
      open={Boolean(table)}
      onClose={onClose}
      title={table ? `${table.name} — ${table.areaName}` : 'Table Details'}
      subtitle={
        table
          ? `${table.format} Mahjong${activeSlot ? ` • ${activeSlot.label}` : ''}`
          : undefined
      }
    >
      {table && (
        <div className="space-y-6">
          {/* Seat Breakdown */}
          <div className="space-y-2">
            <p className="typo-label">Seat Breakdown</p>
            <div className="divide-y divide-[var(--border-default)] rounded-[var(--radius-md)] border border-[var(--border-default)]">
              {table.seats.map((seat) => (
                <div
                  key={seat.id}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <span>
                    Seat {seat.seatNumber} ({seat.wind})
                  </span>
                  <div className="flex items-center gap-2">
                    {seat.playerName && (
                      <span className="typo-caption">{seat.playerName}</span>
                    )}
                    <Badge
                      tone={
                        seat.status === 'free'
                          ? 'success'
                          : seat.status === 'held'
                            ? 'warning'
                            : seat.status === 'booked'
                              ? 'primary'
                              : 'neutral'
                      }
                    >
                      {seat.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Full / Private Lock Notice */}
          {!isMaintenance && isFull && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3.5">
              <p className="typo-label">
                {isPrivate
                  ? 'Private Table — All 4 Seats Blocked'
                  : 'Table Full'}
              </p>
              <p className="typo-caption mt-1">
                All seats are occupied for this slot. New players cannot join
                this table.
              </p>
            </div>
          )}

          {/* Book Private / Host Open / Join Open with Seat Position Picker */}
          {!isMaintenance && !isFull && (
            <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3.5">
              <p className="typo-label">
                {isVip
                  ? 'VIP Table — Full Table Booking Only (All 4 Seats)'
                  : allFree
                    ? 'Book Private or Host Open Table'
                    : `Join Open Table (${freeSeats.length} seat${freeSeats.length > 1 ? 's' : ''} free)`}
              </p>

              {isVip && (
                <p className="typo-caption">
                  VIP tables can only be booked as an entire private table.
                  Single-seat booking is not allowed.
                </p>
              )}

              {allFree ? (
                <div className="grid grid-cols-2 gap-2">
                  <FormField label="Game Format">
                    <select
                      value={format}
                      onChange={(e) =>
                        setFormat(e.target.value as ParlorTable['format'])
                      }
                      className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none focus:border-[var(--color-primary)]"
                    >
                      <option value="American">American</option>
                      <option value="Singaporean">Singaporean</option>
                      <option value="Hong Kong">Hong Kong</option>
                    </select>
                  </FormField>
                  <FormField label="Difficulty Level">
                    <select
                      value={skillLevel}
                      onChange={(e) =>
                        setSkillLevel(
                          e.target.value as NonNullable<
                            ParlorTable['skillLevel']
                          >,
                        )
                      }
                      className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none focus:border-[var(--color-primary)]"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </FormField>
                </div>
              ) : (
                <div className="rounded-[var(--radius-sm)] bg-[var(--bg-muted)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  Locked by first player:{' '}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {table.format} • {table.skillLevel ?? 'Intermediate'}
                  </span>
                </div>
              )}

              {allFree && !isVip && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('private')}
                    className={`cursor-pointer rounded-[var(--radius-md)] border px-3 py-2 text-xs font-medium transition-colors ${
                      mode === 'private'
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                        : 'border-[var(--border-default)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Private (All 4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('open')}
                    className={`cursor-pointer rounded-[var(--radius-md)] border px-3 py-2 text-xs font-medium transition-colors ${
                      mode === 'open'
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                        : 'border-[var(--border-default)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Open (Pick Seats)
                  </button>
                </div>
              )}

              {!isVip && (mode === 'open' || !allFree) && (
                <div className="space-y-1.5">
                  <p className="typo-caption">
                    Select seat position(s) at table (e.g. 1 or 2 players):
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {table.seats.map((seat) => {
                      const isFree = seat.status === 'free';
                      const picked = selectedSeats.includes(seat.seatNumber);
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          disabled={!isFree}
                          onClick={() => toggleSeatSelection(seat.seatNumber)}
                          className={`flex items-center justify-between rounded-[var(--radius-sm)] border px-2.5 py-2 text-xs font-medium transition-colors ${
                            !isFree
                              ? 'cursor-not-allowed border-[var(--border-default)] bg-[var(--bg-muted)] text-[var(--text-muted)] opacity-60'
                              : picked
                                ? 'cursor-pointer border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                                : 'cursor-pointer border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--color-primary)]'
                          }`}
                        >
                          <span>
                            {seat.wind} (#{seat.seatNumber})
                          </span>
                          <span>
                            {isFree
                              ? picked
                                ? 'Selected'
                                : 'Free'
                              : seat.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <FormField label="Booking Reference">
                <input
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
                />
              </FormField>

              <FormField label="Player / Group Name" required>
                <input
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
                />
              </FormField>

              <Button className="w-full" onClick={handleConfirmAllotment}>
                {allFree && mode === 'private'
                  ? 'Allot Private Table (4 Seats)'
                  : `Reserve ${selectedSeats.length} Seat(s)`}
              </Button>
            </div>
          )}

          {/* Turnaround & Maintenance Block */}
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3.5">
            <p className="typo-label">Turnaround &amp; Maintenance Block</p>
            {!isMaintenance && (
              <FormField label="Block Reason">
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
                />
              </FormField>
            )}
            <Button
              variant={isMaintenance ? 'primary' : 'danger'}
              className="w-full"
              onClick={() => {
                onToggleMaintenance(table.id, reason);
                onClose();
              }}
            >
              {isMaintenance ? 'Release Maintenance Block' : 'Block Table'}
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
