import { useState } from 'react';
import toast from 'react-hot-toast';
import { Edit2, Plus, Wallet } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  FormField,
  Input,
  Modal,
  PageHeader,
  PhoneInput,
  isValidTenDigitPhone,
  type DataTableColumn,
} from '@/components';
import { useTenantAccess } from '@/modules/access/hooks/useTenantAccess';
import {
  customersApi,
  type Customer,
} from '@/modules/customers/api/customersApi';
import { useSubmissionKey } from '@/lib/http/submissionKey';

export default function CustomersScreen() {
  const access = useTenantAccess();
  const scope = { ...access.scope, storeId: access.storeId ?? '' };
  const scopeKey = `${scope.sessionId}:${scope.organizationId}:${scope.storeId}`;
  const [paging, setPaging] = useState({ scopeKey, page: 1 });
  const page = paging.scopeKey === scopeKey ? paging.page : 1;
  const [dialog, setDialog] = useState<{
    scopeKey: string;
    customer?: Customer;
  }>();
  const [phoneInput, setPhoneInput] = useState('');
  const open = dialog?.scopeKey === scopeKey;
  const editing = open ? dialog.customer : undefined;
  const [create, creating] = customersApi.useCreateCustomerMutation();
  const [update, updating] = customersApi.useUpdateCustomerMutation();
  const busy = creating.isLoading || updating.isLoading;
  const key = useSubmissionKey();
  const customers = customersApi.useCustomersQuery(
    { ...scope, page },
    {
      skip:
        !access.storeId || !access.allows('read', 'CustomerProfile', 'store'),
    },
  );
  const canCreate =
    !!access.storeId && access.allows('create', 'CustomerProfile', 'store');
  const canUpdate =
    !!access.storeId && access.allows('update', 'CustomerProfile', 'store');

  const saveCustomer = async (form: FormData) => {
    const displayName = String(form.get('displayName')).trim();
    const email = String(form.get('email')).trim();
    if (!displayName || busy) return;
    try {
      if (editing && canUpdate) {
        await update({
          scope,
          id: editing.id,
          data: { displayName, email: email || null },
        }).unwrap();
      } else if (!editing && canCreate) {
        const phone = phoneInput.trim();
        if (!isValidTenDigitPhone(phone)) {
          toast.error('Enter a valid country code and 10-digit phone number');
          return;
        }
        const data = { displayName, phone, ...(email ? { email } : {}) };
        await create({ scope, data, key: key.for({ scope, data }) }).unwrap();
        key.clear();
        setPaging({ scopeKey, page: 1 });
      } else {
        return;
      }
      toast.success('Customer saved');
      setDialog(undefined);
    } catch (error) {
      toast.error(
        (error as { message?: string }).message ?? 'Could not save customer',
      );
    }
  };

  const columns: DataTableColumn<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortValue: (c) => c.displayName,
      render: (c) => (
        <div>
          <p className="font-medium">{c.displayName}</p>
          <p className="typo-caption">{c.phone}</p>
        </div>
      ),
    },
    {
      key: 'pref',
      header: 'Format & Skill',
      render: () => (
        <div className="flex gap-1.5">
          <Badge tone="accent">—</Badge>
          <Badge tone="neutral">—</Badge>
        </div>
      ),
    },
    {
      key: 'wallet',
      header: 'Wallet Balance',
      render: () => <span className="typo-caption">—</span>,
    },
    {
      key: 'reason',
      header: 'Last Adjustment',
      render: () => <span className="typo-caption">—</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled
            title="Wallet credits are unavailable"
          >
            <Wallet className="h-3.5 w-3.5" />
            Adjust Credits
          </Button>
          {canUpdate && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setDialog({ scopeKey, customer: c })}
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers & Wallet Credits"
        subtitle="Manage player profiles, credit validity, and staff-audited wallet adjustments."
        actions={
          canCreate && (
            <Button
              size="sm"
              onClick={() => {
                setPhoneInput('');
                setDialog({ scopeKey });
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Customer
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={customers.currentData?.items ?? []}
        rowKey={(c) => c.id}
        serverPagination={
          customers.currentData && {
            page,
            totalPages: customers.currentData.meta.totalPages,
            totalItems: customers.currentData.meta.total,
            onPageChange: (page) => setPaging({ scopeKey, page }),
          }
        }
        searchPlaceholder="Search customer name or phone..."
        searchFilter={(c, q) =>
          c.displayName.toLowerCase().includes(q) || c.phone.includes(q)
        }
      />

      {customers.isError && <p role="alert">Could not load customers.</p>}

      <Modal
        open={open}
        onClose={() => setDialog(undefined)}
        title={editing ? 'Edit Customer' : 'Add Customer'}
      >
        <form
          key={editing?.id ?? 'new'}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void saveCustomer(new FormData(event.currentTarget));
          }}
        >
          <FormField label="Customer Name" required>
            <Input
              name="displayName"
              defaultValue={editing?.displayName}
              required
              maxLength={120}
            />
          </FormField>
          <FormField label="Phone" required={!editing}>
            <PhoneInput
              value={editing ? editing.phone : phoneInput}
              onChange={setPhoneInput}
              disabled={!!editing}
            />
          </FormField>
          <FormField label="Email">
            <Input
              name="email"
              type="email"
              defaultValue={editing?.email ?? ''}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDialog(undefined)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              Save Customer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
