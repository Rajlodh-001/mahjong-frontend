import { Save } from 'lucide-react';
import { Badge, Button, Card, FormField, Input } from '@/components';
import type { BaseTablePricing } from '@/utils/data/tables/pricing/pricingData';

interface BasePricingGridProps {
  items: BaseTablePricing[];
  disabled?: boolean;
  onChangePrice: (
    id: string,
    field: 'privateTablePriceInr' | 'openSeatPriceInr',
    value: number | null,
  ) => void;
  onSave: (id: string) => void;
}

export function BasePricingGrid({
  items,
  disabled,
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
                  ? 'Per-seat rates apply to shareable tables'
                  : 'Full private table booking only (no single-seat booking)'}
              </p>
            </div>
            <Badge tone={item.tableType === 'Normal' ? 'primary' : 'accent'}>
              {item.tableType}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Book Table Price (₹)">
              <Input
                type="number"
                disabled={disabled}
                min={0}
                value={item.privateTablePriceInr ?? ''}
                placeholder="Set a rate"
                step="0.01"
                onChange={(e) =>
                  onChangePrice(
                    item.id,
                    'privateTablePriceInr',
                    e.target.value === '' ? null : e.target.valueAsNumber,
                  )
                }
              />
            </FormField>

            {item.allowsSingleSeat && (
              <FormField label="Per-Seat Price (₹)">
                <Input
                  type="number"
                  disabled={disabled}
                  min={0}
                  value={item.openSeatPriceInr ?? ''}
                  placeholder="Set a rate"
                  step="0.01"
                  onChange={(e) =>
                    onChangePrice(
                      item.id,
                      'openSeatPriceInr',
                      e.target.value === '' ? null : e.target.valueAsNumber,
                    )
                  }
                />
              </FormField>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              size="sm"
              disabled={
                disabled ||
                item.privateTablePriceInr === null ||
                !Number.isFinite(item.privateTablePriceInr) ||
                item.privateTablePriceInr < 0 ||
                (item.openSeatPriceInr !== null &&
                  (!Number.isFinite(item.openSeatPriceInr) ||
                    item.openSeatPriceInr < 0))
              }
              onClick={() => onSave(item.id)}
            >
              <Save className="h-3.5 w-3.5" />
              Save Base Rates
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
