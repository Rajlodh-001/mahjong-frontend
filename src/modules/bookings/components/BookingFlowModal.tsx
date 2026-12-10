import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import {
  Button,
  DateTimeButton,
  Dropdown,
  FormField,
  Input,
  Modal,
} from '@/components';
import type {
  BookingFlowType,
  MahjongFormat,
  SkillLevel,
} from '@/utils/data/bookings/list/bookingsData';
import {
  INITIAL_CUSTOMERS,
  type CustomerWalletRecord,
} from '@/utils/data/customers/list/customersData';

interface NewBookingPayload {
  flow: BookingFlowType;
  hostName: string;
  customerPhone?: string;
  format: MahjongFormat;
  skill: SkillLevel;
  slotLabel: string;
  tableId?: string;
  tableName?: string;
  seatsBooked?: number;
  seatNumbers?: Array<1 | 2 | 3 | 4>;
  paymentMode?: 'pay_now' | 'pay_later' | 'upi_link';
  paymentMethod?: 'UPI' | 'NetBanking' | 'Card' | 'Cash' | 'Wallet';
  paymentRef?: string;
}

interface BookingFlowModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitBooking: (values: NewBookingPayload) => void;
}

const normalizePhone = (v: string) => v.replace(/[^0-9]/g, '');

export function BookingFlowModal({
  open,
  onClose,
  onSubmitBooking,
}: BookingFlowModalProps) {
  const { slots, tables, selectedSlotId } = useAppSelector(
    (state) => state.tables,
  );
  const { formats, levels } = useAppSelector((state) => state.games);

  const [customers, setCustomers] =
    useState<CustomerWalletRecord[]>(INITIAL_CUSTOMERS);
  const [date, setDate] = useState('2026-12-09');
  const [slotId, setSlotId] = useState(selectedSlotId || slots[0]?.id || 'slot-2');
  const [flow, setFlow] = useState<BookingFlowType>('open_join');
  const [tableId, setTableId] = useState('');
  const [seatCount, setSeatCount] = useState(1);
  const [format, setFormat] = useState<MahjongFormat>('Hong Kong');
  const [skill, setSkill] = useState<SkillLevel>('Intermediate');
  const [phone, setPhone] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [paymentMode, setPaymentMode] = useState<'pay_now' | 'pay_later'>(
    'pay_now',
  );
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI' | 'NetBanking' | 'Card' | 'Cash'
  >('UPI');
  const [paymentRef, setPaymentRef] = useState('');

  // Nested Quick Add Customer popup state
  const [customerPopupOpen, setCustomerPopupOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustFormat, setNewCustFormat] = useState<MahjongFormat>('Hong Kong');
  const [newCustSkill, setNewCustSkill] = useState<SkillLevel>('Intermediate');

  const availableTables = useMemo(() => {
    return tables.filter((t) => {
      if (t.slotId !== slotId || t.bookingType === 'maintenance') return false;
      const freeCount = t.seats.filter((s) => s.status === 'free').length;
      if (freeCount === 0) return false;
      const isVip =
        t.areaId === 'vip-suite' || t.name.toLowerCase().includes('vip');
      if (flow === 'private') return freeCount === 4;
      if (isVip) return false; // VIP tables can only be booked privately (all 4 seats)
      if (flow === 'open_host') return freeCount === 4;
      return freeCount > 0 && freeCount < 4; // open_join
    });
  }, [tables, slotId, flow]);

  const activeTable = useMemo(
    () =>
      availableTables.find((t) => t.id === tableId) ?? availableTables[0] ?? null,
    [availableTables, tableId],
  );

  const freeSeats = useMemo(
    () => activeTable?.seats.filter((s) => s.status === 'free') ?? [],
    [activeTable],
  );
  const freeCount = freeSeats.length;
  const isFirstBooking = freeCount === 4;

  useEffect(() => {
    if (!open) return;
    setSlotId(selectedSlotId || slots[0]?.id || 'slot-2');
  }, [open, selectedSlotId, slots]);

  useEffect(() => {
    if (availableTables.length === 0) {
      setTableId('');
      return;
    }
    if (!availableTables.some((t) => t.id === tableId)) {
      setTableId(availableTables[0].id);
    }
  }, [availableTables, tableId]);

  useEffect(() => {
    if (!activeTable) return;
    if (flow === 'private') {
      setSeatCount(4);
    } else {
      setSeatCount((prev) => Math.min(Math.max(1, prev), Math.max(1, freeCount)));
    }
    if (!isFirstBooking) {
      setFormat(activeTable.format);
      setSkill(activeTable.skillLevel ?? 'Intermediate');
    }
  }, [activeTable, flow, freeCount, isFirstBooking]);

  const openQuickCustomerPopup = (prefillPhone = phone) => {
    setNewCustPhone(prefillPhone);
    setNewCustName(playerName);
    setNewCustEmail('');
    setNewCustFormat(format);
    setNewCustSkill(skill);
    setCustomerPopupOpen(true);
  };

  const handlePhoneLookup = () => {
    const clean = normalizePhone(phone);
    if (!clean) {
      openQuickCustomerPopup('');
      return;
    }
    const found = customers.find((c) => normalizePhone(c.phone).endsWith(clean));
    if (found) {
      setPlayerName(found.name);
      setPhone(found.phone);
      if (isFirstBooking) {
        setFormat(found.preferredFormat);
        setSkill(found.skillLevel);
      }
      toast.success(`Matched customer: ${found.name}`);
    } else {
      toast('Number not found — add customer details');
      openQuickCustomerPopup(phone);
    }
  };

  const handleSaveQuickCustomer = () => {
    if (!newCustName.trim()) {
      toast.error('Customer name is required');
      return;
    }
    const created: CustomerWalletRecord = {
      id: `c-${Date.now()}`,
      name: newCustName.trim(),
      phone: newCustPhone.trim() || 'Walk-in',
      preferredFormat: newCustFormat,
      skillLevel: newCustSkill,
      walletBalanceInr: 0,
      creditValidUntil: '—',
    };
    setCustomers((prev) => [created, ...prev]);
    setPlayerName(created.name);
    setPhone(created.phone);
    if (isFirstBooking) {
      setFormat(created.preferredFormat);
      setSkill(created.skillLevel);
    }
    setCustomerPopupOpen(false);
    toast.success(`Customer "${created.name}" added`);
  };

  const handleSubmit = () => {
    if (!activeTable) {
      toast.error('No available table for the selected slot and flow');
      return;
    }
    if (!playerName.trim()) {
      openQuickCustomerPopup(phone);
      return;
    }
    const count = flow === 'private' ? 4 : Math.min(Math.max(1, seatCount), freeCount);
    const chosenSeats = freeSeats.slice(0, count).map((s) => s.seatNumber);
    const activeSlot = slots.find((s) => s.id === slotId);

    onSubmitBooking({
      flow,
      hostName: playerName.trim(),
      customerPhone: phone.trim() || undefined,
      format: isFirstBooking ? format : activeTable.format,
      skill: isFirstBooking ? skill : (activeTable.skillLevel ?? 'Intermediate'),
      slotLabel: activeSlot?.label ?? slotId,
      tableId: activeTable.id,
      tableName: activeTable.name,
      seatsBooked: count,
      seatNumbers: chosenSeats,
      paymentMode,
      paymentMethod: paymentMode === 'pay_now' ? paymentMethod : undefined,
      paymentRef: paymentMode === 'pay_now' ? paymentRef : undefined,
    });

    setPlayerName('');
    setPhone('');
    setPaymentRef('');
  };

  const formatOptions = formats
    .filter((f) => f.isActive)
    .map((f) => ({ label: f.name, value: f.name }));
  const levelOptions = levels
    .filter((l) => l.isActive)
    .map((l) => ({ label: l.name, value: l.name }));

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="New Table Booking"
        subtitle="Pick date, slot, available table, seats, and player details."
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          {/* 1. Schedule & Table */}
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)]/40 p-3.5">
            <p className="typo-label text-[var(--color-primary)]">
              1. Schedule & Table
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Booking Date">
                <DateTimeButton
                  mode="date"
                  value={date}
                  onChange={setDate}
                  className="w-full justify-between"
                />
              </FormField>
              <FormField label="3-Hour Slot">
                <Dropdown
                  fullWidth
                  value={slotId}
                  onChange={setSlotId}
                  options={slots
                    .filter((s) => s.isActive)
                    .map((s) => ({ label: s.label, value: s.id }))}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Book Table">
                <Dropdown
                  fullWidth
                  value={flow}
                  onChange={(v) => setFlow(v as BookingFlowType)}
                  options={[
                    { label: 'Join Table', value: 'open_join' },
                    { label: 'Host Table', value: 'open_host' },
                    { label: 'Private Table (All 4)', value: 'private' },
                  ]}
                />
              </FormField>

              <FormField label="Available Table">
                <Dropdown
                  fullWidth
                  searchable
                  value={activeTable?.id ?? ''}
                  onChange={setTableId}
                  placeholder="No tables available for this flow"
                  options={availableTables.map((t) => {
                    const free = t.seats.filter((s) => s.status === 'free').length;
                    const isVip =
                      t.areaId === 'vip-suite' ||
                      t.name.toLowerCase().includes('vip');
                    return {
                      label: `${t.name} (${free}/4 free${isVip ? ' • VIP' : ''})`,
                      value: t.id,
                      description: t.areaName,
                    };
                  })}
                />
              </FormField>
            </div>
          </div>

          {/* 2. Game & Seats */}
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)]/40 p-3.5">
            <p className="typo-label text-[var(--color-primary)]">
              2. Seats, Format & Difficulty
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField label="No. of Seats">
                <Input
                  type="number"
                  min={1}
                  max={Math.max(1, freeCount)}
                  disabled={flow === 'private' || !activeTable}
                  value={flow === 'private' ? 4 : seatCount}
                  onChange={(e) => setSeatCount(Number(e.target.value) || 1)}
                />
              </FormField>

              <FormField label="Game Format">
                <Dropdown
                  fullWidth
                  disabled={!isFirstBooking}
                  value={format}
                  onChange={(v) => setFormat(v as MahjongFormat)}
                  options={formatOptions}
                />
              </FormField>

              <FormField label="Difficulty Level">
                <Dropdown
                  fullWidth
                  disabled={!isFirstBooking}
                  value={skill}
                  onChange={(v) => setSkill(v as SkillLevel)}
                  options={levelOptions}
                />
              </FormField>
            </div>

            {!isFirstBooking && activeTable && (
              <p className="typo-caption rounded-[var(--radius-sm)] bg-[var(--bg-surface)] px-3 py-1.5">
                Format & difficulty locked by first player:{' '}
                <span className="font-semibold text-[var(--text-primary)]">
                  {activeTable.format} • {activeTable.skillLevel ?? 'Intermediate'}
                </span>
              </p>
            )}
          </div>

          {/* 3. Player / Customer */}
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)]/40 p-3.5">
            <p className="typo-label text-[var(--color-primary)]">
              3. Customer Details
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Customer Phone">
                <div className="flex gap-2">
                  <Input
                    type="tel"
                    placeholder="Enter phone number..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handlePhoneLookup}
                  >
                    Lookup
                  </Button>
                </div>
              </FormField>

              <FormField label="Player / Host Name" required>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="e.g. Mei Tan"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => openQuickCustomerPopup(phone)}
                    title="Add new customer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </FormField>
            </div>
          </div>

          {/* 4. Payment Option */}
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)]/40 p-3.5">
            <p className="typo-label text-[var(--color-primary)]">
              4. Payment Option
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField label="Payment Mode">
                <Dropdown
                  fullWidth
                  value={paymentMode}
                  onChange={(v) =>
                    setPaymentMode(v as 'pay_now' | 'pay_later')
                  }
                  options={[
                    { label: 'Pay Now (Staff Verified)', value: 'pay_now' },
                    { label: 'Pay Later (At Check-in / Checkout)', value: 'pay_later' },
                    {
                      label: 'Send UPI Link (Coming Soon)',
                      value: 'upi_link',
                      disabled: true,
                    },
                  ]}
                />
              </FormField>

              {paymentMode === 'pay_now' && (
                <>
                  <FormField label="Payment Method">
                    <Dropdown
                      fullWidth
                      value={paymentMethod}
                      onChange={(v) =>
                        setPaymentMethod(
                          v as 'UPI' | 'NetBanking' | 'Card' | 'Cash',
                        )
                      }
                      options={[
                        { label: 'UPI', value: 'UPI' },
                        { label: 'NetBanking', value: 'NetBanking' },
                        { label: 'Card', value: 'Card' },
                        { label: 'Cash', value: 'Cash' },
                      ]}
                    />
                  </FormField>
                  <FormField label="UTR / Reference (Optional)">
                    <Input
                      type="text"
                      placeholder="e.g. UTR123456"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                    />
                  </FormField>
                </>
              )}
            </div>
          </div>

          {/* Summary & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2.5">
            <div className="text-xs text-[var(--text-secondary)]">
              {activeTable ? (
                <>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {activeTable.name}
                  </span>{' '}
                  • {flow === 'private' ? 4 : seatCount} seat(s) •{' '}
                  <span className="font-semibold text-[var(--color-primary)]">
                    ₹{(flow === 'private' ? 4 : seatCount) * 600}
                  </span>
                </>
              ) : (
                'Select an available table to continue'
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSubmit}>
                Confirm Booking
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Top Popup: Quick Add Customer (when phone not given / not found) */}
      <Modal
        open={customerPopupOpen}
        onClose={() => setCustomerPopupOpen(false)}
        title="Add Customer Details"
        subtitle="Customer not found — create a quick profile for this booking."
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Customer Name" required>
              <Input
                type="text"
                placeholder="Full name"
                value={newCustName}
                onChange={(e) => setNewCustName(e.target.value)}
              />
            </FormField>
            <FormField label="Phone Number">
              <Input
                type="tel"
                placeholder="+91 98765 43210"
                value={newCustPhone}
                onChange={(e) => setNewCustPhone(e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Email (Optional)">
            <Input
              type="email"
              placeholder="player@example.com"
              value={newCustEmail}
              onChange={(e) => setNewCustEmail(e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Preferred Game Format">
              <Dropdown
                fullWidth
                value={newCustFormat}
                onChange={(v) => setNewCustFormat(v as MahjongFormat)}
                options={formatOptions}
              />
            </FormField>
            <FormField label="Difficulty Level">
              <Dropdown
                fullWidth
                value={newCustSkill}
                onChange={(v) => setNewCustSkill(v as SkillLevel)}
                options={levelOptions}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCustomerPopupOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveQuickCustomer}>
              Save & Use Customer
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
