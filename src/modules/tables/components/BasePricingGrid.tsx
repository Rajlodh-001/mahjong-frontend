import { Save } from 'lucide-react';
import { Badge, Button, Card, FormField, Input } from '@/components';
import type { BaseTablePricing } from '@/utils/data/tables/pricing/pricingData';

interface BasePricingGridProps {
  items: BaseTablePricing[];
  onChangePrice: (
    id: string,
    field: 'privateTablePriceInr' | 'openSeatPriceInr',
    value: number,
  ) => void;
  onSave: (tableType: string) => void;
}

export function BasePricingGrid({
  items,
  onChangePrice,
  onSave,
}: BasePricingGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item) => (
        <Card key={item.id} className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="typo-h3">{item.label}</h3>
              <p className="typo-caption">
                {item.allowsSingleSeat
                  ? 'Supports both full private table and per-seat open/join'
                  : 'Full private table booking only (no single-seat booking)'}
              </p>
            </div>
            <Badge tone={item.tableType === 'VIP' ? 'accent' : 'primary'}>
              {item.tableType}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Book Table Price (₹)">
              <Input
                type="number"
                min={0}
                value={item.privateTablePriceInr}
                onChange={(e) =>
                  onChangePrice(
                    item.id,
                    'privateTablePriceInr',
                    Number(e.target.value) || 0,
                  )
                }
              />
            </FormField>

            {item.allowsSingleSeat && (
              <FormField label="Per-Seat Price (₹)">
                <Input
                  type="number"
                  min={0}
                  value={item.openSeatPriceInr ?? 0}
                  onChange={(e) =>
                    onChangePrice(
                      item.id,
                      'openSeatPriceInr',
                      Number(e.target.value) || 0,
                    )
                  }
                />
              </FormField>
            )}
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={() => onSave(item.tableType)}>
              <Save className="h-3.5 w-3.5" />
              Save Base Rates
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
