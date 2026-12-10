import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Dropdown,
  FormField,
  PageHeader,
  Tabs,
  type DataTableColumn,
} from '@/components';
import {
  INITIAL_VENUE_SETTINGS,
  ROLE_PERMISSION_MATRIX,
  type RoleMatrixRow,
  type VenuePricingConfig,
} from '@/utils/data/settings/venue/venueSettingsData';

export default function SettingsScreen() {
  const [tab, setTab] = useState<'venue' | 'roles'>('venue');
  const [config, setConfig] = useState<VenuePricingConfig>(INITIAL_VENUE_SETTINGS);

  const roleColumns: DataTableColumn<RoleMatrixRow>[] = [
    {
      key: 'module',
      header: 'Module',
      render: (r) => <span className="font-medium">{r.module}</span>,
    },
    {
      key: 'orgAdmin',
      header: 'Org Admin',
      render: (r) => <Badge tone="primary">{r.orgAdmin}</Badge>,
    },
    {
      key: 'storeManager',
      header: 'Store Manager',
      render: (r) => <Badge tone="accent">{r.storeManager}</Badge>,
    },
    {
      key: 'cashier',
      header: 'Cashier',
      render: (r) => <Badge tone="neutral">{r.cashier}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venue Settings & RBAC Matrix"
        subtitle="Configure pricing, cancellation rules, booking limits, and role permissions."
      />

      <Tabs
        value={tab}
        onChange={(v) => setTab(v as 'venue' | 'roles')}
        options={[
          { id: 'venue', label: 'Pricing & Rules' },
          { id: 'roles', label: 'Role Permission Matrix' },
        ]}
      />

      {tab === 'venue' && (
        <Card className="max-w-2xl space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Private Table Price (₹)">
              <input
                type="number"
                value={config.privateTablePriceInr}
                onChange={(e) =>
                  setConfig({ ...config, privateTablePriceInr: Number(e.target.value) })
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Open Seat Price (₹)">
              <input
                type="number"
                value={config.openSeatPriceInr}
                onChange={(e) =>
                  setConfig({ ...config, openSeatPriceInr: Number(e.target.value) })
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Cancellation Cutoff (Hours)">
              <input
                type="number"
                value={config.cancellationCutoffHours}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    cancellationCutoffHours: Number(e.target.value),
                  })
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Max Bookings / User / Day">
              <input
                type="number"
                value={config.maxBookingsPerUserPerDay}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    maxBookingsPerUserPerDay: Number(e.target.value),
                  })
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Max Wallet Redeem (%)">
              <input
                type="number"
                value={config.maxWalletRedeemPercent}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    maxWalletRedeemPercent: Number(e.target.value),
                  })
                }
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Payment Gateway">
              <Dropdown
                fullWidth
                value={config.paymentGateway}
                onChange={(v) =>
                  setConfig({
                    ...config,
                    paymentGateway: v as 'Razorpay' | 'Cashfree',
                  })
                }
                options={[
                  { label: 'Razorpay', value: 'Razorpay' },
                  { label: 'Cashfree', value: 'Cashfree' },
                ]}
              />
            </FormField>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={() => toast.success('Venue rules saved locally')}>
              Save Settings
            </Button>
          </div>
        </Card>
      )}

      {tab === 'roles' && (
        <DataTable
          columns={roleColumns}
          data={ROLE_PERMISSION_MATRIX}
          rowKey={(r) => r.id}
        />
      )}
    </div>
  );
}
