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
import type { RoleMatrixRow } from '@/utils/data/settings/venue/venueSettingsData';
import { useTenantAccess } from '@/modules/access/hooks/useTenantAccess';
import { accessApi } from '@/modules/access/api/accessApi';
import { setupApi } from '@/modules/tables/api/setupApi';
import { storeSettingsApi } from '@/modules/tables/api/storeSettingsApi';

const modules = [
  ['Bookings & Waitlist', ['Booking', 'TableSession']],
  ['Tables & Maintenance', ['Table', 'TableBlock']],
  ['Events & Ticketing', ['Event']],
  ['Wallet & Refunds', ['Wallet', 'Payment']],
  ['Organization, Store & Users', ['Organization', 'Store', 'RoleAssignment']],
] as const;

export default function SettingsScreen() {
  const [tab, setTab] = useState<'venue' | 'roles'>('venue');
  const access = useTenantAccess();
  const scope = { ...access.scope, storeId: access.storeId ?? '' };
  const scopeKey = `${scope.sessionId}:${scope.organizationId}:${scope.storeId}`;
  const [edit, setEdit] = useState<{
    scopeKey: string;
    price?: string;
    seat?: string;
    cutoff?: string;
    limit?: string;
  }>();
  const draft = edit?.scopeKey === scopeKey ? edit : { scopeKey };
  const configurations = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'configurations', page: 1 },
    {
      skip: !scope.storeId || !access.allows('read', 'Table', 'store'),
    },
  );
  const normal = configurations.currentData?.items.find(
    (row) => row.code === 'NORMAL',
  );
  const prices = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'pricing', page: 1 },
    {
      skip:
        !access.enabled ||
        !access.allows('read', 'PricingRule', 'organization'),
    },
  );
  const price = prices.currentData?.items.find(
    (row) => row.configurationId === normal?.id,
  );
  const policy = storeSettingsApi.usePolicyQuery(scope, {
    skip: !scope.storeId || !access.allows('read', 'BookingPolicy', 'store'),
  }).currentData;
  const roles =
    accessApi.useRolesQuery(access.scope, {
      skip:
        !access.enabled ||
        !access.allows('read', 'RoleAssignment', 'organization'),
    }).currentData?.roles ?? [];
  const [savePrice, savingPrice] = setupApi.useSaveSetupMutation();
  const [savePolicy, savingPolicy] =
    storeSettingsApi.useUpdateSettingsMutation();
  const canEditPrice =
    !!normal && access.allows('update', 'PricingRule', 'organization');
  const canEditPolicy =
    !!policy && access.allows('update', 'BookingPolicy', 'store');
  const amount = (minor?: number | null) =>
    minor == null ? '' : String(minor / 100);
  const describe = (role: string, resources: readonly string[]) =>
    [
      ...new Set(
        roles
          .find(({ name }) => name === role)
          ?.permissions.filter(
            (permission) =>
              permission.enabled && resources.includes(permission.resource),
          )
          .map(({ action }) => action) ?? [],
      ),
    ].join(' / ') || '—';
  const matrix = roles.length
    ? modules.map(([module, resources]) => ({
        id: module,
        module,
        orgAdmin: describe('OrgAdmin', resources),
        storeManager: describe('StoreManager', resources),
        cashier: describe('StoreStaff', resources),
      }))
    : [];

  const save = async () => {
    try {
      if (
        normal &&
        canEditPrice &&
        (draft.price !== undefined || draft.seat !== undefined)
      ) {
        const privatePrice =
          draft.price ?? amount(price?.privateTablePriceMinorUnits);
        const seatPrice = draft.seat ?? amount(price?.openSeatPriceMinorUnits);
        if (
          !privatePrice ||
          !seatPrice ||
          Number(privatePrice) < 0 ||
          Number(seatPrice) < 0
        ) {
          toast.error('Enter both table prices');
          return;
        }
        await savePrice({
          scope,
          resource: 'pricing',
          data: {
            configurationId: normal.id,
            privateTablePriceMinorUnits: Math.round(Number(privatePrice) * 100),
            openSeatPriceMinorUnits: Math.round(Number(seatPrice) * 100),
          },
        }).unwrap();
      }
      if (
        policy &&
        canEditPolicy &&
        (draft.cutoff !== undefined || draft.limit !== undefined)
      ) {
        await savePolicy({
          scope,
          resource: 'policy',
          data: {
            holdTtlMinutes: policy.holdTtlMinutes,
            cancellationCutoffHours: Number(
              draft.cutoff ?? policy.cancellationCutoffHours,
            ),
            maxBookingsPerUserPerDay: Number(
              draft.limit ?? policy.maxBookingsPerUserPerDay,
            ),
          },
        }).unwrap();
      }
      setEdit(undefined);
      toast.success('Venue settings saved');
    } catch (error) {
      toast.error(
        (error as { message?: string }).message ?? 'Could not save settings',
      );
    }
  };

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
      header: 'Store Staff',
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
                value={
                  draft.price ?? amount(price?.privateTablePriceMinorUnits)
                }
                disabled={!canEditPrice}
                onChange={(e) => setEdit({ ...draft, price: e.target.value })}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Open Seat Price (₹)">
              <input
                type="number"
                value={draft.seat ?? amount(price?.openSeatPriceMinorUnits)}
                disabled={!canEditPrice}
                onChange={(e) => setEdit({ ...draft, seat: e.target.value })}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Cancellation Cutoff (Hours)">
              <input
                type="number"
                value={draft.cutoff ?? policy?.cancellationCutoffHours ?? ''}
                disabled={!canEditPolicy}
                onChange={(e) => setEdit({ ...draft, cutoff: e.target.value })}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Max Bookings / User / Day">
              <input
                type="number"
                value={draft.limit ?? policy?.maxBookingsPerUserPerDay ?? ''}
                disabled={!canEditPolicy}
                onChange={(e) => setEdit({ ...draft, limit: e.target.value })}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Max Wallet Redeem (%)">
              <input
                type="number"
                disabled
                placeholder="Unavailable"
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
              />
            </FormField>
            <FormField label="Payment Gateway">
              <Dropdown
                fullWidth
                value=""
                disabled
                placeholder="Unavailable"
                onChange={() => undefined}
                options={[
                  { label: 'Razorpay', value: 'Razorpay' },
                  { label: 'Cashfree', value: 'Cashfree' },
                ]}
              />
            </FormField>
          </div>
          <div className="flex justify-end pt-2">
            <Button
              onClick={() => void save()}
              disabled={
                (!canEditPrice && !canEditPolicy) ||
                edit?.scopeKey !== scopeKey ||
                savingPrice.isLoading ||
                savingPolicy.isLoading
              }
            >
              Save Settings
            </Button>
          </div>
        </Card>
      )}

      {tab === 'roles' && (
        <DataTable columns={roleColumns} data={matrix} rowKey={(r) => r.id} />
      )}
    </div>
  );
}
