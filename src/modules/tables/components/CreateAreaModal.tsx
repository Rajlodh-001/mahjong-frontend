import { useForm } from 'react-hook-form';
import { Button, FormField, Modal } from '@/components';

interface CreateAreaForm {
  name: string;
}

interface CreateAreaModalProps {
  open: boolean;
  onClose: () => void;
  onCreateArea: (name: string) => void;
}

export function CreateAreaModal({
  open,
  onClose,
  onCreateArea,
}: CreateAreaModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAreaForm>({
    defaultValues: { name: '' },
  });

  const submit = (values: CreateAreaForm) => {
    onCreateArea(values.name);
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Playing Area"
      subtitle="Add a room or zone (e.g. Terrace Lounge, VIP Room 2)."
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <FormField
          label="Area Name"
          required
          error={errors.name?.message}
        >
          <input
            type="text"
            placeholder="e.g. Terrace Lounge"
            {...register('name', { required: 'Area name is required' })}
            className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create Area</Button>
        </div>
      </form>
    </Modal>
  );
}
