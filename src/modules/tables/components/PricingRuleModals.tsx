import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Button,
  DateTimeButton,
  Dropdown,
  FormField,
  Input,
  Modal,
} from '@/components';
import type { ManagedTimeSlot } from '../store/tablesSlice';
import type {
  SpecialDatePricingRule,
  WeekdayPricingRule,
} from '@/utils/data/tables/pricing/pricingData';

const ALL_DAYS: WeekdayPricingRule['days'] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

interface WeekdayRuleModalProps {
  open: boolean;
  slots: ManagedTimeSlot[];
  onClose: () => void;
  onSave: (rule: Omit<WeekdayPricingRule, 'id' | 'isActive'>) => void;
}

export function WeekdayRuleModal({
  open,
  slots,
  onClose,
  onSave,
}: WeekdayRuleModalProps) {
  const [name, setName] = useState('');
  const [days, setDays] = useState<WeekdayPricingRule['days']>([
    'Fri',
    'Sat',
    'Sun',
  ]);
  const [slotLabel, setSlotLabel] = useState(slots[0]?.label ?? 'All Slots');
  const [seatPrice, setSeatPrice] = useState(700);
  const [privatePrice, setPrivatePrice] = useState(2600);
  const [vipPrice, setVipPrice] = useState(4000);

  const toggleDay = (day: WeekdayPricingRule['days'][number]) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSubmit = () => {
    if (!name.trim() || days.length === 0) {
      toast.error('Rule name and at least one weekday are required');
      return;
    }
    onSave({
      name: name.trim(),
      days,
      slotLabel,
      normalSeatPriceInr: seatPrice,
      normalPrivatePriceInr: privatePrice,
      vipPrivatePriceInr: vipPrice,
    });
    setName('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Weekday & Slot Rule"
      subtitle="Override base rates for specific days of the week and time slots."
    >
      <div className="space-y-4">
        <FormField label="Rule Name" required>
          <Input
            type="text"
            placeholder="e.g. Friday Evening Peak"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </FormField>

        <FormField label="Days of Week">
          <div className="flex flex-wrap gap-1.5">
            {ALL_DAYS.map((day) => {
              const active = days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`cursor-pointer rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </FormField>

        <FormField label="Time Slot">
          <Dropdown
            fullWidth
            value={slotLabel}
            onChange={setSlotLabel}
            options={[
              { label: 'All Slots', value: 'All Slots' },
              ...slots.map((s) => ({ label: s.label, value: s.label })),
            ]}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Normal Seat (₹)">
            <Input
              type="number"
              value={seatPrice}
              onChange={(e) => setSeatPrice(Number(e.target.value) || 0)}
            />
          </FormField>
          <FormField label="Normal Private (₹)">
            <Input
              type="number"
              value={privatePrice}
              onChange={(e) => setPrivatePrice(Number(e.target.value) || 0)}
            />
          </FormField>
          <FormField label="VIP Table (₹)">
            <Input
              type="number"
              value={vipPrice}
              onChange={(e) => setVipPrice(Number(e.target.value) || 0)}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            Save Rule
          </Button>
        </div>
      </div>
    </Modal>
  );
}

interface SpecialDateModalProps {
  open: boolean;
  slots: ManagedTimeSlot[];
  onClose: () => void;
  onSave: (rule: Omit<SpecialDatePricingRule, 'id' | 'isActive'>) => void;
}

export function SpecialDateModal({
  open,
  slots,
  onClose,
  onSave,
}: SpecialDateModalProps) {
  const [date, setDate] = useState('2026-12-25');
  const [slotLabel, setSlotLabel] = useState('All Slots');
  const [reason, setReason] = useState('');
  const [seatPrice, setSeatPrice] = useState(850);
  const [privatePrice, setPrivatePrice] = useState(3200);
  const [vipPrice, setVipPrice] = useState(4800);

  const handleSubmit = () => {
    if (!reason.trim()) {
      toast.error('Reason / occasion is required');
      return;
    }
    onSave({
      date,
      slotLabel,
      reason: reason.trim(),
      normalSeatPriceInr: seatPrice,
      normalPrivatePriceInr: privatePrice,
      vipPrivatePriceInr: vipPrice,
    });
    setReason('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Special Date Pricing"
      subtitle="Highest priority override for holidays, events, or specific dates."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Specific Date">
            <DateTimeButton
              mode="date"
              value={date}
              onChange={setDate}
              className="w-full justify-between"
            />
          </FormField>
          <FormField label="Time Slot">
            <Dropdown
              fullWidth
              value={slotLabel}
              onChange={setSlotLabel}
              options={[
                { label: 'All Slots', value: 'All Slots' },
                ...slots.map((s) => ({ label: s.label, value: s.label })),
              ]}
            />
          </FormField>
        </div>

        <FormField label="Occasion / Reason" required>
          <Input
            type="text"
            placeholder="e.g. Diwali Night Special"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Normal Seat (₹)">
            <Input
              type="number"
              value={seatPrice}
              onChange={(e) => setSeatPrice(Number(e.target.value) || 0)}
            />
          </FormField>
          <FormField label="Normal Private (₹)">
            <Input
              type="number"
              value={privatePrice}
              onChange={(e) => setPrivatePrice(Number(e.target.value) || 0)}
            />
          </FormField>
          <FormField label="VIP Table (₹)">
            <Input
              type="number"
              value={vipPrice}
              onChange={(e) => setVipPrice(Number(e.target.value) || 0)}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            Save Override
          </Button>
        </div>
      </div>
    </Modal>
  );
}
