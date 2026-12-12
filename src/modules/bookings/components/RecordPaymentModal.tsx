import { useState } from 'react';
import { Badge, Button, Dropdown, FormField, Input, Modal } from '@/components';
import type { BookingRecord } from '@/utils/data/bookings/list/bookingsData';

interface RecordPaymentModalProps {
  booking: BookingRecord | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (input: {
    bookingId: string;
    paymentMethod: 'UPI' | 'NetBanking' | 'Card' | 'Cash';
    paymentRef?: string;
  }) => void;
}

export function RecordPaymentModal({
  booking,
  busy,
  onClose,
  onConfirm,
}: RecordPaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI' | 'NetBanking' | 'Card' | 'Cash'
  >('UPI');
  const [paymentRef, setPaymentRef] = useState('');

  if (!booking) return null;

  const canRecord =
    booking.status !== 'Cancelled' && booking.paymentStatus === 'Pending';

  const statusTone =
    booking.paymentStatus === 'Successful' ||
    booking.paymentStatus === 'Refunded'
      ? 'success'
      : booking.paymentStatus === 'Pending' ||
          booking.paymentStatus === 'Refund pending'
        ? 'warning'
        : 'danger';

  return (
    <Modal
      open
      onClose={onClose}
      title={`Payment Status — #${booking.ref}`}
      subtitle={`${booking.hostName} • ${booking.tableName} • ₹${booking.amountInr}`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)]/40 px-3.5 py-2.5 text-xs">
          <div>
            <p className="typo-caption">Current Payment Status</p>
            <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
              ₹{booking.amountInr}
              {booking.paymentMethod ? ` • ${booking.paymentMethod}` : ''}
              {booking.paymentRef ? ` (${booking.paymentRef})` : ''}
            </p>
          </div>
          <Badge tone={statusTone}>{booking.paymentStatus}</Badge>
        </div>

        {canRecord ? (
          <>
            <FormField label="Payment Method" required>
              <Dropdown
                fullWidth
                value={paymentMethod}
                onChange={(v) =>
                  setPaymentMethod(v as 'UPI' | 'NetBanking' | 'Card' | 'Cash')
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

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={busy}
                onClick={() => {
                  onConfirm({
                    bookingId: booking.id,
                    paymentMethod,
                    paymentRef: paymentRef.trim() || undefined,
                  });
                  onClose();
                }}
              >
                Confirm Payment (₹{booking.amountInr})
              </Button>
            </div>
          </>
        ) : (
          <div className="flex justify-end pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
