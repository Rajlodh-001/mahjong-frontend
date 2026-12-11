import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, FormField, Input } from '@/components';

interface CreateOrgValues {
  name: string;
  ownerUserId: string;
}

export default function CreateOrganizationScreen() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrgValues>();

  const onSubmit = async (values: CreateOrgValues) => {
    const trimmed = values.name.trim();
    toast.success(`Organization "${trimmed}" created`);
    navigate('/super-admin/organizations');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <h1 className="typo-h2">Create Organization</h1>
        <p className="typo-body mt-0.5">
          Provision an organization and assign its initial OrgOwner.
        </p>
      </div>

      <FormField
        label="Organization Name"
        required
        error={errors.name?.message}
      >
        <Input
          type="text"
          placeholder="e.g. Mahjeri Club"
          maxLength={120}
          error={Boolean(errors.name)}
          {...register('name', {
            required: 'Organization name is required',
            validate: (v) =>
              v.trim().length >= 1 || 'Organization name cannot be blank',
            maxLength: { value: 120, message: 'Max 120 characters' },
          })}
        />
      </FormField>

      <FormField
        label="Owner User ID (UUID)"
        required
        error={errors.ownerUserId?.message}
      >
        <Input
          type="text"
          placeholder="11111111-1111-4111-8111-111111111111"
          error={Boolean(errors.ownerUserId)}
          {...register('ownerUserId', {
            required: 'Owner User ID is required',
            pattern: {
              value:
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
              message: 'Enter a valid UUID',
            },
          })}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Create Organization
      </Button>

      <p className="text-center text-xs text-[var(--text-secondary)]">
        <Link to="/login" className="text-[var(--color-primary)] hover:underline">
          Back to Sign in
        </Link>
      </p>
    </form>
  );
}
