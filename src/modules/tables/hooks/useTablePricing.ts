import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTenantAccess } from '@/modules/access/hooks/useTenantAccess';
import type {
  BaseTablePricing,
  SpecialDatePricingRule,
  WeekdayPricingRule,
} from '@/utils/data/tables/pricing/pricingData';
import {
  setupApi,
  type SetupResource,
  type SetupRow,
  type TableCategory,
} from '../api/setupApi';
import type { ManagedTimeSlot } from '../store/tablesSlice';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const inr = (value?: number | null) => (value ?? 0) / 100;
const minorUnits = (value: number) => Math.round(value * 100);

export function useTablePricing() {
  const access = useTenantAccess();
  const scope = { ...access.scope, storeId: access.storeId ?? '' };
  const scopeKey = `${scope.sessionId}:${scope.organizationId}:${scope.storeId}`;
  const [tab, setTab] = useState<'base' | 'weekday' | 'special'>('base');
  const [modal, setModal] = useState<{
    scopeKey: string;
    kind: 'weekday' | 'special' | 'tier';
  }>();
  const [draft, setDraft] = useState<{
    scopeKey: string;
    entries: Record<string, Partial<BaseTablePricing>>;
  }>();
  const entries = draft?.scopeKey === scopeKey ? draft.entries : {};
  const [basePage, setBasePage] = useState(1);
  const [save, saving] = setupApi.useSaveSetupMutation();
  const canReadStore =
    !!scope.storeId && access.allows('read', 'PricingRule', 'store');
  const canEditBase = access.allows('update', 'PricingRule', 'organization');
  const canCreate =
    !!scope.storeId && access.allows('create', 'PricingRule', 'store');
  const canEditRules =
    !!scope.storeId && access.allows('update', 'PricingRule', 'store');
  const slotsQuery = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'slots', page: 1 },
    {
      skip: !scope.storeId || !access.allows('read', 'TimeSlot', 'store'),
    },
  );
  const baseQuery = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'pricing', page: basePage },
    {
      skip:
        !access.enabled ||
        !access.allows('read', 'PricingRule', 'organization'),
    },
  );
  const weekdayQuery = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'weekdays', page: 1 },
    { skip: !canReadStore },
  );
  const specialQuery = setupApi.useSetupRowsQuery(
    { ...scope, resource: 'specialDates', page: 1 },
    { skip: !canReadStore },
  );

  const slots: ManagedTimeSlot[] = (slotsQuery.currentData?.items ?? []).map(
    (slot) => ({
      id: slot.id,
      label: slot.label ?? '',
      start: slot.startsAtTime?.slice(0, 5) ?? '',
      end: slot.endsAtTime?.slice(0, 5) ?? '',
      turnaroundMins: slot.turnaroundMinutes ?? 0,
      isActive: !!slot.isActive,
    }),
  );
  const basePricing: BaseTablePricing[] = (
    baseQuery.currentData?.items ?? []
  ).flatMap((price) => {
    if (!price.configurationId) return [];
    const normal = price.category === 'normal';
    return [
      {
        id: price.configurationId,
        tableType: normal
          ? 'Normal'
          : price.category === 'premium'
            ? 'Premium'
            : 'Private Room',
        label: price.name ?? 'Pricing tier',
        allowsSingleSeat: normal,
        privateTablePriceInr:
          price.privateTablePriceMinorUnits == null
            ? null
            : inr(price.privateTablePriceMinorUnits),
        openSeatPriceInr:
          price.openSeatPriceMinorUnits == null
            ? null
            : inr(price.openSeatPriceMinorUnits),
        ...entries[price.configurationId],
      },
    ];
  });
  const ruleValues = (row: SetupRow) => ({
    id: row.id,
    slotLabel: row.slotTemplateId
      ? (slots.find((slot) => slot.id === row.slotTemplateId)?.label ?? '—')
      : 'All Slots',
    normalSeatPriceInr: inr(row.normalSeatPriceMinorUnits),
    normalPrivatePriceInr: inr(row.normalPrivatePriceMinorUnits),
    vipPrivatePriceInr: inr(row.vipPrivatePriceMinorUnits),
    isActive: row.isActive ?? false,
  });
  const weekdayRules: WeekdayPricingRule[] = (
    weekdayQuery.currentData?.items ?? []
  ).map((row) => ({
    ...ruleValues(row),
    name: row.name ?? '',
    days: days.filter((_, index) => row.daysOfWeek?.includes(index + 1)),
  }));
  const specialRules: SpecialDatePricingRule[] = (
    specialQuery.currentData?.items ?? []
  ).map((row) => ({
    ...ruleValues(row),
    date: row.date ?? '',
    reason: row.reason ?? '',
  }));
  const ruleData = (
    rule: Omit<SpecialDatePricingRule, 'id' | 'isActive' | 'date' | 'reason'>,
  ) => ({
    slotTemplateId:
      rule.slotLabel === 'All Slots'
        ? null
        : slots.find(({ label }) => label === rule.slotLabel)?.id,
    normalSeatPriceMinorUnits: minorUnits(rule.normalSeatPriceInr),
    normalPrivatePriceMinorUnits: minorUnits(rule.normalPrivatePriceInr),
    vipPrivatePriceMinorUnits: minorUnits(rule.vipPrivatePriceInr),
  });
  const persist = async (
    resource: SetupResource,
    data: object,
    id?: string,
  ) => {
    if (saving.isLoading) return false;
    try {
      await save({ scope, resource, id, data }).unwrap();
      toast.success(
        resource === 'pricingTiers' ? 'Pricing tier created' : 'Pricing saved',
      );
      return true;
    } catch (error) {
      toast.error(
        (error as { message?: string }).message ?? 'Could not save pricing',
      );
      return false;
    }
  };
  const toggle = (
    resource: 'weekdays' | 'specialDates',
    rule?: { id: string; isActive: boolean },
  ) => {
    if (canEditRules && rule)
      void persist(resource, { isActive: !rule.isActive }, rule.id);
  };

  return {
    slots,
    tab,
    setTab,
    basePricing,
    basePage,
    setBasePage,
    baseTotalPages: baseQuery.currentData?.meta.totalPages ?? 0,
    baseError: baseQuery.isError,
    baseLoading: baseQuery.isFetching,
    canCreateTier: access.allows(
      'create',
      'TableConfiguration',
      'organization',
    ),
    tierModalOpen: modal?.scopeKey === scopeKey && modal.kind === 'tier',
    setTierModalOpen: (open: boolean) =>
      setModal(open ? { scopeKey, kind: 'tier' } : undefined),
    async addTier(input: {
      name: string;
      code: string;
      category: TableCategory;
      allowsSharing: boolean;
    }) {
      if (!access.allows('create', 'TableConfiguration', 'organization'))
        return;
      if (await persist('pricingTiers', input)) {
        setBasePage(1);
        setModal(undefined);
      }
    },
    weekdayRules,
    specialRules,
    busy: saving.isLoading,
    canEditBase,
    canCreate,
    canEditRules,
    wkModalOpen: modal?.scopeKey === scopeKey && modal.kind === 'weekday',
    spModalOpen: modal?.scopeKey === scopeKey && modal.kind === 'special',
    setWkModalOpen: (open: boolean) =>
      setModal(open ? { scopeKey, kind: 'weekday' } : undefined),
    setSpModalOpen: (open: boolean) =>
      setModal(open ? { scopeKey, kind: 'special' } : undefined),
    updateBasePrice: (
      id: string,
      field: 'privateTablePriceInr' | 'openSeatPriceInr',
      value: number | null,
    ) =>
      setDraft({
        scopeKey,
        entries: { ...entries, [id]: { ...entries[id], [field]: value } },
      }),
    async saveBasePricing(id: string) {
      const item = basePricing.find((row) => row.id === id);
      if (!canEditBase || !item || item.privateTablePriceInr === null) return;
      if (
        await persist('pricing', {
          configurationId: item.id,
          privateTablePriceMinorUnits: minorUnits(item.privateTablePriceInr),
          openSeatPriceMinorUnits:
            item.openSeatPriceInr === null
              ? null
              : minorUnits(item.openSeatPriceInr),
        })
      ) {
        setDraft((current) => {
          if (current?.scopeKey !== scopeKey) return current;
          const next = { ...current.entries };
          delete next[item.id];
          return { scopeKey, entries: next };
        });
      }
    },
    async addWeekdayRule(rule: Omit<WeekdayPricingRule, 'id' | 'isActive'>) {
      if (!canCreate) return;
      const data = ruleData(rule);
      if (data.slotTemplateId === undefined)
        return toast.error('Choose a time slot');
      if (
        await persist('weekdays', {
          ...data,
          name: rule.name,
          daysOfWeek: rule.days.map((day) => days.indexOf(day) + 1),
        })
      )
        setModal(undefined);
    },
    toggleWeekdayRule: (id: string) =>
      toggle(
        'weekdays',
        weekdayRules.find((row) => row.id === id),
      ),
    async addSpecialRule(
      rule: Omit<SpecialDatePricingRule, 'id' | 'isActive'>,
    ) {
      if (!canCreate) return;
      const data = ruleData(rule);
      if (data.slotTemplateId === undefined)
        return toast.error('Choose a time slot');
      if (
        await persist('specialDates', {
          ...data,
          date: rule.date,
          reason: rule.reason,
        })
      )
        setModal(undefined);
    },
    toggleSpecialRule: (id: string) =>
      toggle(
        'specialDates',
        specialRules.find((row) => row.id === id),
      ),
  };
}
