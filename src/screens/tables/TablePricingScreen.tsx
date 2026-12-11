import { useState } from 'react';
import type { TableCategory } from '@/modules/tables/api/setupApi';
import { Plus } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  Tabs,
  type DataTableColumn,
} from '@/components';
import {
  BasePricingGrid,
  SpecialDateModal,
  useTablePricing,
  WeekdayRuleModal,
} from '@/modules/tables';
import type {
  SpecialDatePricingRule,
  WeekdayPricingRule,
} from '@/utils/data/tables/pricing/pricingData';

export default function TablePricingScreen() {
  const vm = useTablePricing();
  const [category, setCategory] = useState<TableCategory>('normal');

  const weekdayColumns: DataTableColumn<WeekdayPricingRule>[] = [
    {
      key: 'name',
      header: 'Rule',
      render: (r) => (
        <div>
          <p className="font-medium">{r.name}</p>
          <p className="typo-caption">{r.slotLabel}</p>
        </div>
      ),
    },
    {
      key: 'days',
      header: 'Days',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.days.map((d) => (
            <Badge key={d} tone="neutral">
              {d}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'prices',
      header: 'Rates (Seat / Private / VIP)',
      render: (r) => (
        <span className="typo-mono text-xs">
          ₹{r.normalSeatPriceInr} / ₹{r.normalPrivatePriceInr} / ₹
          {r.vipPrivatePriceInr}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge tone={r.isActive ? 'success' : 'danger'}>
          {r.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button
          size="sm"
          variant={r.isActive ? 'danger' : 'primary'}
          disabled={!vm.canEditRules || vm.busy}
          onClick={() => vm.toggleWeekdayRule(r.id)}
        >
          {r.isActive ? 'Disable' : 'Enable'}
        </Button>
      ),
    },
  ];

  const specialColumns: DataTableColumn<SpecialDatePricingRule>[] = [
    {
      key: 'date',
      header: 'Date & Slot',
      render: (r) => (
        <div>
          <p className="typo-mono font-medium">{r.date}</p>
          <p className="typo-caption">{r.slotLabel}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Occasion / Reason',
      render: (r) => <span className="font-medium">{r.reason}</span>,
    },
    {
      key: 'prices',
      header: 'Rates (Seat / Private / VIP)',
      render: (r) => (
        <span className="typo-mono text-xs">
          ₹{r.normalSeatPriceInr} / ₹{r.normalPrivatePriceInr} / ₹
          {r.vipPrivatePriceInr}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge tone={r.isActive ? 'success' : 'danger'}>
          {r.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button
          size="sm"
          variant={r.isActive ? 'danger' : 'primary'}
          disabled={!vm.canEditRules || vm.busy}
          onClick={() => vm.toggleSpecialRule(r.id)}
        >
          {r.isActive ? 'Disable' : 'Enable'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table & Seat Pricing"
        subtitle="Configure base seat/table rates, weekday & slot rules, and special date overrides."
        actions={
          vm.tab === 'weekday' ? (
            <Button
              size="sm"
              disabled={!vm.canCreate}
              onClick={() => vm.setWkModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Weekday Rule
            </Button>
          ) : vm.tab === 'special' ? (
            <Button
              size="sm"
              disabled={!vm.canCreate}
              onClick={() => vm.setSpModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Special Date
            </Button>
          ) : vm.canCreateTier ? (
            <Button
              size="sm"
              onClick={() => {
                setCategory('normal');
                vm.setTierModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Create Pricing Tier
            </Button>
          ) : undefined
        }
      />

      <Tabs
        value={vm.tab}
        onChange={(v) => vm.setTab(v as 'base' | 'weekday' | 'special')}
        options={[
          { id: 'base', label: 'Base Table Pricing' },
          {
            id: 'weekday',
            label: 'Weekday & Slot Rules',
            badge: vm.weekdayRules.length,
          },
          {
            id: 'special',
            label: 'Special Date Overrides',
            badge: vm.specialRules.length,
          },
        ]}
      />

      {vm.tab === 'base' ? (
        <>
          {vm.baseError && <p role="alert">Could not load pricing tiers.</p>}
          {vm.baseLoading && vm.basePricing.length === 0 && (
            <p role="status">Loading pricing tiers…</p>
          )}
          <BasePricingGrid
            items={vm.basePricing}
            disabled={!vm.canEditBase || vm.busy || vm.baseLoading}
            onChangePrice={vm.updateBasePrice}
            onSave={vm.saveBasePricing}
          />
          {vm.baseTotalPages > 1 && (
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="secondary"
                disabled={vm.basePage <= 1}
                onClick={() => vm.setBasePage(vm.basePage - 1)}
              >
                Previous
              </Button>
              <span>
                Page {vm.basePage} of {vm.baseTotalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={vm.basePage >= vm.baseTotalPages}
                onClick={() => vm.setBasePage(vm.basePage + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <p className="typo-caption">
          Overrides apply by category. One full-table rate covers both Premium
          and Private Room tiers.
        </p>
      )}

      <Modal
        open={vm.tierModalOpen}
        title="Create Pricing Tier"
        subtitle="Set base rates on the tier card after creating it."
        onClose={() => vm.setTierModalOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const name = String(form.get('name')).trim();
            const code = String(form.get('code')).trim();
            if (!name || !code || vm.busy) return;
            void vm.addTier({
              name,
              code,
              category,
              allowsSharing: category === 'normal' && form.has('sharing'),
            });
          }}
        >
          <FormField label="Tier Name" required>
            <Input
              name="name"
              aria-label="Tier Name"
              placeholder="e.g. Main Hall Plus"
              maxLength={120}
              required
            />
          </FormField>
          <FormField label="Tier Code" required>
            <Input
              name="code"
              aria-label="Tier Code"
              placeholder="e.g. MAIN_HALL_PLUS"
              maxLength={32}
              pattern="[a-zA-Z0-9]+((?:-|_)[a-zA-Z0-9]+)*"
              required
            />
          </FormField>
          <FormField label="Category" required>
            <select
              aria-label="Category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as TableCategory)
              }
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="normal">Normal</option>
              <option value="premium">Premium</option>
              <option value="private_room">Private Room</option>
            </select>
          </FormField>
          {category === 'normal' && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="sharing" defaultChecked /> Allow
              per-seat bookings
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => vm.setTierModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={vm.busy || !vm.canCreateTier}>
              Create Tier
            </Button>
          </div>
        </form>
      </Modal>

      {vm.tab === 'weekday' && (
        <DataTable
          columns={weekdayColumns}
          data={vm.weekdayRules}
          rowKey={(r) => r.id}
          stickyHeader
          pageSize={8}
          searchPlaceholder="Search weekday rule..."
          searchKeys={['name', 'slotLabel']}
        />
      )}

      {vm.tab === 'special' && (
        <DataTable
          columns={specialColumns}
          data={vm.specialRules}
          rowKey={(r) => r.id}
          stickyHeader
          pageSize={8}
          searchPlaceholder="Search date or occasion..."
          searchKeys={['date', 'reason', 'slotLabel']}
        />
      )}

      <WeekdayRuleModal
        open={vm.wkModalOpen}
        slots={vm.slots}
        onClose={() => vm.setWkModalOpen(false)}
        onSave={vm.addWeekdayRule}
      />

      <SpecialDateModal
        open={vm.spModalOpen}
        slots={vm.slots}
        onClose={() => vm.setSpModalOpen(false)}
        onSave={vm.addSpecialRule}
      />
    </div>
  );
}
