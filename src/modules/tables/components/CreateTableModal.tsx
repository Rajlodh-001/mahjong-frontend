import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button, FormField, Input, Modal } from '@/components';
import type {
  ParlorTable,
  PlayingArea,
} from '@/utils/data/tables/inventory/tablesInventory';

interface CreateTableForm {
  name: string;
  areaId: string;
  format: ParlorTable['format'];
}

interface CreateTableModalProps {
  open: boolean;
  areas: PlayingArea[];
  defaultAreaId?: string;
  editingTable?: ParlorTable | null;
  onClose: () => void;
  onCreateTable: (payload: CreateTableForm) => void;
  onUpdateTable?: (payload: CreateTableForm & { id: string }) => void;
}

export function CreateTableModal({
  open,
  areas,
  defaultAreaId,
  editingTable,
  onClose,
  onCreateTable,
  onUpdateTable,
}: CreateTableModalProps) {
  const isEdit = Boolean(editingTable);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTableForm>({
    defaultValues: {
      name: '',
      areaId:
        defaultAreaId && defaultAreaId !== 'all'
          ? defaultAreaId
          : (areas[0]?.id ?? ''),
      format: 'Hong Kong',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingTable) {
      reset({
        name: editingTable.name,
        areaId: editingTable.areaId,
        format: editingTable.format,
      });
    } else {
      reset({
        name: '',
        areaId:
          defaultAreaId && defaultAreaId !== 'all'
            ? defaultAreaId
            : (areas[0]?.id ?? ''),
        format: 'Hong Kong',
      });
    }
  }, [open, editingTable, defaultAreaId, areas, reset]);

  const submit = (values: CreateTableForm) => {
    if (editingTable && onUpdateTable) {
      onUpdateTable({ ...values, id: editingTable.id });
    } else {
      onCreateTable(values);
    }
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Mahjong Table' : 'Create Mahjong Table'}
      subtitle={
        isEdit
          ? 'Update table name, playing area, or default Mahjong format.'
          : 'Adds a new 4-seat physical table to the selected playing area.'
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <FormField label="Table Name" required error={errors.name?.message}>
          <Input
            type="text"
            placeholder="e.g. Table 07"
            error={Boolean(errors.name)}
            {...register('name', { required: 'Table name is required' })}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Playing Area" required error={errors.areaId?.message}>
            <select
              {...register('areaId', { required: 'Area is required' })}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
            >
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Default Format">
            <select
              {...register('format')}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
            >
              <option value="American">American</option>
              <option value="Singaporean">Singaporean</option>
              <option value="Hong Kong">Hong Kong</option>
            </select>
          </FormField>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {isEdit ? 'Save Changes' : 'Create Table'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
