import { useState } from 'react';
import toast from 'react-hot-toast';
import { Wallet } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Modal,
  PageHeader,
  type DataTableColumn,
} from '@/components';
import {
  INITIAL_CUSTOMERS,
  type CustomerWalletRecord,
} from '@/utils/data/customers/list/customersData';

export default function CustomersScreen() {
  const [customers, setCustomers] =
    useState<CustomerWalletRecord[]>(INITIAL_CUSTOMERS);
  const [editing, setEditing] = useState<CustomerWalletRecord | null>(null);
  const [delta, setDelta] = useState('500');
  const [actionType, setActionType] = useState<'add' | 'remove'>('add');
  const [reason, setReason] = useState('');

  const handleAdjust = () => {
    if (!editing) return;
    if (!reason.trim()) {
      toast.error('A reason is required for wallet credit adjustments');
      return;
    }
    const amount = Math.max(0, Number(delta) || 0);
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== editing.id) return c;
        const nextBalance =
          actionType === 'add'
            ? c.walletBalanceInr + amount
            : Math.max(0, c.walletBalanceInr - amount);
        return {
          ...c,
          walletBalanceInr: nextBalance,
          lastAdjustmentReason: `${actionType === 'add' ? '+' : '-'}₹${amount}: ${reason.trim()}`,
        };
      }),
    );
    toast.success('Wallet credits updated');
    setReason('');
    setEditing(null);
  };

  const columns: DataTableColumn<CustomerWalletRecord>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <p className="font-medium">{c.name}</p>
          <p className="typo-caption">{c.phone}</p>
        </div>
      ),
    },
    {
      key: 'pref',
      header: 'Format & Skill',
      render: (c) => (
        <div className="flex gap-1.5">
          <Badge tone="accent">{c.preferredFormat}</Badge>
          <Badge tone="neutral">{c.skillLevel}</Badge>
        </div>
      ),
    },
    {
      key: 'wallet',
      header: 'Wallet Balance',
      sortValue: (c) => c.walletBalanceInr,
      render: (c) => (
        <div>
          <p className="font-semibold">₹{c.walletBalanceInr}</p>
          <p className="typo-caption">Valid until {c.creditValidUntil}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Last Adjustment',
      render: (c) => (
        <span className="typo-caption">
          {c.lastAdjustmentReason ?? 'No adjustments'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <Button size="sm" variant="secondary" onClick={() => setEditing(c)}>
          <Wallet className="h-3.5 w-3.5" />
          Adjust Credits
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers & Wallet Credits"
        subtitle="Manage player profiles, credit validity, and staff-audited wallet adjustments."
      />

      <DataTable
        columns={columns}
        data={customers}
        rowKey={(c) => c.id}
        searchPlaceholder="Search customer name or phone..."
        searchFilter={(c, q) =>
          c.name.toLowerCase().includes(q) || c.phone.includes(q)
        }
      />

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Adjust Wallet — ${editing?.name ?? ''}`}
        subtitle={`Current balance: ₹${editing?.walletBalanceInr ?? 0}`}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Action">
              <select
                value={actionType}
                onChange={(e) =>
                  setActionType(e.target.value as 'add' | 'remove')
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              >
                <option value="add">Add Credits</option>
                <option value="remove">Remove Credits</option>
              </select>
            </FormField>
            <FormField label="Amount (₹)">
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
          </div>
          <FormField label="Adjustment Reason" required>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Refund to wallet for slot cancellation"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleAdjust}>Save Adjustment</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
