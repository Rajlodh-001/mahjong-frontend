import { Plus } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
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
            <Button size="sm" onClick={() => vm.setWkModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Weekday Rule
            </Button>
          ) : vm.tab === 'special' ? (
            <Button size="sm" onClick={() => vm.setSpModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Special Date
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

      {vm.tab === 'base' && (
        <BasePricingGrid
          items={vm.basePricing}
          onChangePrice={vm.updateBasePrice}
          onSave={vm.saveBasePricing}
        />
      )}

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
