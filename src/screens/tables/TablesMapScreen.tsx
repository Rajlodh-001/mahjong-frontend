import { useState } from 'react';
import { Badge, DateTimeButton, PageHeader, Tabs } from '@/components';
import {
  CinemaSeatMap,
  TableAllotmentDrawer,
  useTablesMap,
} from '@/modules/tables';
import type { PlayingAreaId } from '@/utils/data/tables/inventory/tablesInventory';

export default function TablesMapScreen() {
  const {
    slots,
    areas,
    selectedSlotId,
    selectedArea,
    visibleTables,
    selectedTable,
    stats,
    setSlot,
    setArea,
    openTableDrawer,
    closeTableDrawer,
    toggleMaintenance,
    allotTable,
  } = useTablesMap();

  const [selectedDate, setSelectedDate] = useState('2026-12-07');

  return (
    <div className="space-y-6">
      <PageHeader
        title="View Tables — Cinema Seat Map"
        subtitle="Inspect seat availability by 3-hour slot and reserve private or open seat positions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">{stats.free} Free</Badge>
            <Badge tone="primary">{stats.booked} Booked</Badge>
            <Badge tone="warning">{stats.held} Held</Badge>
            <Badge tone="neutral">{stats.blocked} Blocked</Badge>
          </div>
        }
      />

      {/* Date & 3-Hour Slot Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <DateTimeButton
          mode="date"
          size="sm"
          color="primary"
          value={selectedDate}
          onChange={setSelectedDate}
        />
        {slots.map((slot) => (
          <button
            key={slot.id}
            type="button"
            onClick={() => setSlot(slot.id)}
            className={`cursor-pointer rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSlotId === slot.id
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                : 'border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {slot.label}
          </button>
        ))}
      </div>

      {/* Playing Area Tabs */}
      <Tabs
        value={selectedArea}
        onChange={(v) => setArea(v as PlayingAreaId | 'all')}
        options={[
          { id: 'all', label: 'All Areas', badge: visibleTables.length },
          ...areas.map((a) => ({ id: a.id, label: a.name })),
        ]}
      />

      <CinemaSeatMap tables={visibleTables} onSelectTable={openTableDrawer} />

      <TableAllotmentDrawer
        table={selectedTable}
        onClose={closeTableDrawer}
        onToggleMaintenance={toggleMaintenance}
        onAllotTable={allotTable}
      />
    </div>
  );
}
