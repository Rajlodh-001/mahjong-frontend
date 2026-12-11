import { useState } from 'react';
import toast from 'react-hot-toast';
import { Copy, Plus, UserPlus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  DateTimeButton,
  Dropdown,
  PageHeader,
  Tabs,
  type DataTableColumn,
} from '@/components';
import { BookingFlowModal, useBookings } from '@/modules/bookings';
import {
  CinemaSeatMap,
  CreateAreaModal,
  CreateTableModal,
  TableAllotmentDrawer,
  useTablesMap,
} from '@/modules/tables';
import type {
  BookingRecord,
  MahjongFormat,
  SkillLevel,
} from '@/utils/data/bookings/list/bookingsData';
import { PageEntrance, SlideUpItem } from '@/components/animation/PageEntrance';

export default function BookingsScreen() {
  const {
    records,
    openTables,
    waitlist,
    filterFormat,
    filterSkill,
    modalOpen,
    openModal,
    closeModal,
    setFormat,
    setSkill,
    submitNewBooking,
    reserveOpenSeat,
    recordPayment,
    joinWaitlist,
  } = useBookings();

  const {
    slots,
    areas,
    selectedSlotId,
    visibleTables,
    selectedTable,
    createAreaOpen,
    createTableOpen,
    editingTable,
    openCreateArea,
    closeCreateArea,
    openCreateTable,
    openEditTable,
    closeCreateTable,
    setSlot,
    openTableDrawer,
    closeTableDrawer,
    submitNewArea,
    submitNewTable,
    submitEditTable,
    toggleMaintenance,
    allotTable,
  } = useTablesMap();

  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [datePreset, setDatePreset] = useState<
    'today' | 'from_today' | 'next_7' | 'custom'
  >('from_today');
  const [rangeFromDate, setRangeFromDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [rangeToDate, setRangeToDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [filterBySelectedSlot, setFilterBySelectedSlot] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'waitlist'>('all');

  const activeSlotObj = slots.find((s) => s.id === selectedSlotId);
  const filteredBookingRecords = filterBySelectedSlot && activeSlotObj
    ? records.filter((r) => r.slotLabel === activeSlotObj.label)
    : records;

  const columns: DataTableColumn<BookingRecord>[] = [
    {
      key: 'ref',
      header: 'Ref',
      sticky: 'left',
      sortValue: (r) => r.ref,
      render: (r) => <span className="typo-mono font-medium">{r.ref}</span>,
    },
    {
      key: 'host',
      header: 'Player / Host',
      sortValue: (r) => r.hostName,
      render: (r) => {
        const count =
          r.seatNumbers && r.seatNumbers.length > 0
            ? r.seatNumbers.length
            : r.seatsBooked;
        const seatLabel = `${count} ${count === 1 ? 'Seat' : 'Seats'}`;
        return (
          <div>
            <p className="font-medium">{r.hostName}</p>
            <p className="typo-caption">
              {r.flow === 'private' ? 'Private Table' : 'Open Table'} •{' '}
              {r.tableName} • {seatLabel}
            </p>
          </div>
        );
      },
    },
    {
      key: 'format',
      header: 'Format & Skill',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="accent">{r.format}</Badge>
          <Badge tone="neutral">{r.skill}</Badge>
        </div>
      ),
    },
    {
      key: 'slot',
      header: '3-Hour Slot',
      render: (r) => <span className="text-xs">{r.slotLabel}</span>,
    },
    {
      key: 'seats',
      header: 'Seats',
      render: (r) => (
        <Badge tone={r.seatsBooked >= r.maxSeats ? 'primary' : 'success'}>
          {r.seatsBooked} / {r.maxSeats}
        </Badge>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (r) => (
        <Badge
          tone={
            r.paymentStatus === 'Successful'
              ? 'success'
              : r.paymentStatus === 'Pending'
                ? 'warning'
                : 'danger'
          }
        >
          ₹{r.amountInr} • {r.paymentStatus}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      sticky: 'right',
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.paymentStatus === 'Pending' && (
            <Button
              size="sm"
              onClick={() =>
                recordPayment({
                  bookingId: r.id,
                  paymentMethod: 'UPI',
                })
              }
            >
              Record Payment
            </Button>
          )}
          {r.whatsappInviteUrl ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                navigator.clipboard?.writeText(r.whatsappInviteUrl ?? '');
                toast.success('WhatsApp invite link copied!');
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Invite Link
            </Button>
          ) : (
            r.paymentStatus !== 'Pending' && (
              <span className="typo-caption">
                {r.paymentMethod ? `Paid (${r.paymentMethod})` : 'Full table'}
              </span>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Overview & Bookings"
        subtitle="Manage physical tables in the bigger floor view and track booked players by date and time."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={openCreateArea}>
              <Plus className="h-3.5 w-3.5" />
              Create Area
            </Button>
            <Button variant="secondary" size="sm" onClick={openCreateTable}>
              <Plus className="h-3.5 w-3.5" />
              Add Table
            </Button>
            <Button size="sm" onClick={openModal}>
              <Plus className="h-3.5 w-3.5" />
              New Booking
            </Button>
          </div>
        }
      />

      {/* Bigger Table View (Cinema Seat Map) + Table Management */}
      <PageEntrance>
        <SlideUpItem delay={0.5}>
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="typo-h3">Floor Tables ({visibleTables.length})</h2>
            <p className="typo-caption">
              Click any table to view/allot seats, or use the edit icon to update table details.
            </p>
          </div>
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
                className={`cursor-pointer rounded-[var(--radius-md)] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedSlotId === slot.id
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {slot.start}–{slot.end}
              </button>
            ))}
          </div>
        </div>

        <CinemaSeatMap
          tables={visibleTables}
          onSelectTable={openTableDrawer}
          onEditTable={openEditTable}
        />
      </Card>
      </SlideUpItem>
      </PageEntrance>

      {/* Unified Tabs + Inline Filter Toolbar */}


      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={activeTab}
          onChange={(v) => setActiveTab(v as 'all' | 'open' | 'waitlist')}
          options={[
            { id: 'all', label: 'Booked Players', badge: filteredBookingRecords.length },
            { id: 'open', label: 'Flow C: Join Open Tables', badge: openTables.length },
            { id: 'waitlist', label: 'Waitlist', badge: waitlist.length },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Dropdown
            size="sm"
            value={datePreset}
            onChange={(v) =>
              setDatePreset(v as 'today' | 'from_today' | 'next_7' | 'custom')
            }
            options={[
              { label: 'Today (Current)', value: 'today' },
              { label: 'From Today Onward', value: 'from_today' },
              { label: 'Next 7 Days', value: 'next_7' },
              { label: 'Custom Date Range', value: 'custom' },
            ]}
          />
          {datePreset === 'custom' && (
            <div className="flex items-center gap-1.5">
              <DateTimeButton
                mode="date"
                size="sm"
                value={rangeFromDate}
                onChange={setRangeFromDate}
              />
              <span className="typo-caption">to</span>
              <DateTimeButton
                mode="date"
                size="sm"
                value={rangeToDate}
                onChange={setRangeToDate}
              />
            </div>
          )}
          <Dropdown
            size="sm"
            value={filterBySelectedSlot ? selectedSlotId : 'all'}
            onChange={(v) => {
              if (v === 'all') {
                setFilterBySelectedSlot(false);
              } else {
                setFilterBySelectedSlot(true);
                setSlot(v);
              }
            }}
            options={[
              { label: 'All Time Slots', value: 'all' },
              ...slots.map((s) => ({ label: s.label, value: s.id })),
            ]}
          />
          <Dropdown
            size="sm"
            color="primary"
            value={filterFormat}
            onChange={(v) => setFormat(v as MahjongFormat | 'All')}
            options={[
              { label: 'All Formats', value: 'All' },
              { label: 'American', value: 'American' },
              { label: 'Singaporean', value: 'Singaporean' },
              { label: 'Hong Kong', value: 'Hong Kong' },
            ]}
          />
          <Dropdown
            size="sm"
            color="accent"
            value={filterSkill}
            onChange={(v) => setSkill(v as SkillLevel | 'All')}
            options={[
              { label: 'All Difficulties', value: 'All' },
              { label: 'Beginner', value: 'Beginner' },
              { label: 'Intermediate', value: 'Intermediate' },
              { label: 'Advanced', value: 'Advanced' },
            ]}
          />
        </div>
      </div>
      

      {activeTab === 'all' && (
        <DataTable
          columns={columns}
          data={filteredBookingRecords}
          rowKey={(r) => r.id}
          stickyHeader
          highlightRow={(r) => r.paymentStatus === 'Pending'}
          pageSize={5}
          searchPlaceholder="Search booking ref, host, or table..."
          searchKeys={['ref', 'hostName', 'tableName']}
        />
      )}

      {activeTab === 'open' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {openTables.map((game) => {
            const left = game.maxSeats - game.seatsBooked;
            return (
              <Card key={game.id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="typo-h3">
                      {game.format} • {game.tableName}
                    </h3>
                    <p className="typo-caption mt-0.5">
                      Hosted by {game.hostName} • {game.slotLabel}
                    </p>
                  </div>
                  <Badge tone="success">{left} seat(s) left</Badge>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Badge tone="neutral">{game.skill}</Badge>
                  <Button
                    size="sm"
                    disabled={left === 0}
                    onClick={() => reserveOpenSeat(game.id, 1)}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Reserve 1 Seat
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === 'waitlist' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                joinWaitlist({
                  playerName: 'Walk-in Waitlist',
                  slotLabel: 'Evening (16:00 – 19:00)',
                  format: 'Hong Kong',
                  skill: 'Intermediate',
                  seatsNeeded: 2,
                })
              }
            >
              + Add Waitlist Request
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {waitlist.map((w) => (
              <Card key={w.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{w.playerName}</p>
                  <p className="typo-caption">
                    {w.format} • {w.skill} • {w.slotLabel}
                  </p>
                </div>
                <Badge tone="warning">{w.seatsNeeded} seats</Badge>
              </Card>
            ))}
          </div>
        </div>
      )}

      <BookingFlowModal
        open={modalOpen}
        onClose={closeModal}
        onSubmitBooking={submitNewBooking}
      />

      <TableAllotmentDrawer
        table={selectedTable}
        onClose={closeTableDrawer}
        onToggleMaintenance={toggleMaintenance}
        onAllotTable={allotTable}
      />

      <CreateAreaModal
        open={createAreaOpen}
        onClose={closeCreateArea}
        onCreateArea={submitNewArea}
      />

      <CreateTableModal
        open={createTableOpen}
        areas={areas}
        editingTable={editingTable}
        onClose={closeCreateTable}
        onCreateTable={submitNewTable}
        onUpdateTable={submitEditTable}
      />
    </div>
  );
}
