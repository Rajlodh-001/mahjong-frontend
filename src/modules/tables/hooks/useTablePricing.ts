import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/app/hooks';
import {
  INITIAL_BASE_PRICING,
  INITIAL_SPECIAL_DATE_PRICING,
  INITIAL_WEEKDAY_RULES,
  type BaseTablePricing,
  type SpecialDatePricingRule,
  type WeekdayPricingRule,
} from '@/utils/data/tables/pricing/pricingData';

export function useTablePricing() {
  const slots = useAppSelector((state) => state.tables.slots);
  const [tab, setTab] = useState<'base' | 'weekday' | 'special'>('base');
  const [basePricing, setBasePricing] =
    useState<BaseTablePricing[]>(INITIAL_BASE_PRICING);
  const [weekdayRules, setWeekdayRules] =
    useState<WeekdayPricingRule[]>(INITIAL_WEEKDAY_RULES);
  const [specialRules, setSpecialRules] = useState<SpecialDatePricingRule[]>(
    INITIAL_SPECIAL_DATE_PRICING,
  );
  const [wkModalOpen, setWkModalOpen] = useState(false);
  const [spModalOpen, setSpModalOpen] = useState(false);

  const updateBasePrice = (
    id: string,
    field: 'privateTablePriceInr' | 'openSeatPriceInr',
    value: number,
  ) => {
    setBasePricing((prev) =>
      prev.map((x) => (x.id === id ? { ...x, [field]: value } : x)),
    );
  };

  const saveBasePricing = (tableType: string) => {
    toast.success(`Saved base pricing for ${tableType}`);
  };

  const addWeekdayRule = (rule: Omit<WeekdayPricingRule, 'id' | 'isActive'>) => {
    setWeekdayRules((prev) => [
      { ...rule, id: `wk-${Date.now()}`, isActive: true },
      ...prev,
    ]);
    setWkModalOpen(false);
    toast.success('Weekday pricing rule added');
  };

  const toggleWeekdayRule = (id: string) => {
    setWeekdayRules((prev) =>
      prev.map((x) => (x.id === id ? { ...x, isActive: !x.isActive } : x)),
    );
  };

  const addSpecialRule = (
    rule: Omit<SpecialDatePricingRule, 'id' | 'isActive'>,
  ) => {
    setSpecialRules((prev) => [
      { ...rule, id: `sp-${Date.now()}`, isActive: true },
      ...prev,
    ]);
    setSpModalOpen(false);
    toast.success('Special date pricing added');
  };

  const toggleSpecialRule = (id: string) => {
    setSpecialRules((prev) =>
      prev.map((x) => (x.id === id ? { ...x, isActive: !x.isActive } : x)),
    );
  };

  return {
    slots,
    tab,
    setTab,
    basePricing,
    weekdayRules,
    specialRules,
    wkModalOpen,
    setWkModalOpen,
    spModalOpen,
    setSpModalOpen,
    updateBasePrice,
    saveBasePricing,
    addWeekdayRule,
    toggleWeekdayRule,
    addSpecialRule,
    toggleSpecialRule,
  };
}
