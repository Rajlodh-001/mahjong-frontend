import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  Dropdown,
  FormField,
  Input,
  Modal,
  PageHeader,
  Tabs,
  type DataTableColumn,
} from '@/components';
import { useAccess } from '@/modules/access';
import type { StaffUserRecord } from '@/utils/data/access/users/accessData';
import type { RoleGrant } from '@/modules/access/api/accessApi';

export default function UsersScreen() {
  const vm = useAccess();
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState<'email' | 'userId'>('email');
  const useUserId = method === 'userId';
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState<RoleGrant>('StoreStaff');
  const [storeId, setStoreId] = useState('');
  const selectedStore =
    vm.stores.find((store) => store.id === storeId) ??
    vm.stores.find((store) => store.id === vm.activeStoreId) ??
    vm.stores[0];

  const noStore = role !== 'OrgAdmin' && !selectedStore;
  const openAddStaff = () => {
    setMethod('email');
    setEmail('');
    setUserId('');
    setRole('StoreStaff');
    setStoreId('');
    vm.setUserModalOpen(true);
  };

  const handleCreate = async () => {
    if (vm.busy || (!useUserId && !email.trim())) return;
    if (
      useUserId &&
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId.trim())
    ) {
      toast.error('Enter the existing account’s user ID');
      return;
    }
    if (noStore) {
      toast.error('Choose a store');
      return;
    }
    if (!useUserId) {
      if (
        await vm.inviteUser(
          email.trim(),
          role,
          role === 'OrgAdmin' ? undefined : selectedStore?.id,
        )
      )
        setEmail('');
      return;
    }
    if (
      await vm.addUser({
        userId: userId.trim(),
        role,
        storeId: role === 'OrgAdmin' ? undefined : selectedStore?.id,
      })
    ) {
      setUserId('');
    }
  };

  const columns: DataTableColumn<StaffUserRecord>[] = [
    {
      key: 'name',
      header: 'User',
      sortValue: (u) => u.name,
      render: (u) => (
        <div>
          <p className="font-medium">{u.name}</p>
          <p className="typo-caption">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (u) => <span className="typo-mono text-xs">{u.phone}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge tone="primary">{u.role}</Badge>,
    },
    {
      key: 'store',
      header: 'Store Scope',
      render: (u) => <span className="text-xs">{u.storeScope}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <Badge tone={u.status === 'Active' ? 'success' : 'danger'}>
          {u.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <Button
          size="sm"
          variant={u.status === 'Active' ? 'danger' : 'primary'}
          onClick={() => void vm.toggleUserStatus(u)}
          disabled={!vm.canManage || vm.busy || u.role === 'OrgOwner'}
        >
          {u.status === 'Active' ? 'Disable' : 'Enable'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Staff Access"
        subtitle="Manage organization and store staff accounts and their assigned roles."
        actions={
          <Button
            size="sm"
            disabled={!vm.canReadOrg && !vm.canReadStore}
            onClick={openAddStaff}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Staff
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={vm.users}
        rowKey={(u) => u.id}
        stickyHeader
        pageSize={20}
        serverPagination={
          vm.members.currentData && {
            page: vm.page,
            totalPages: vm.members.currentData.meta.totalPages,
            totalItems: vm.members.currentData.meta.total,
            onPageChange: vm.setPage,
          }
        }
        searchPlaceholder="Search user name, email, or role..."
        searchKeys={['name', 'email', 'role', 'storeScope']}
      />

      {vm.members.isError && <p role="alert">Could not load staff accounts.</p>}

      <Modal
        open={vm.userModalOpen}
        onClose={() => vm.setUserModalOpen(false)}
        title="Add Staff"
        subtitle={
          useUserId
            ? 'Grant access to an existing account by its user ID.'
            : 'Access begins after the staff member accepts the invitation.'
        }
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleCreate();
          }}
        >
          <Tabs
            value={method}
            onChange={(value) =>
              setMethod(value === 'userId' ? 'userId' : 'email')
            }
            options={[
              { id: 'email', label: 'Invite by email' },
              { id: 'userId', label: 'Existing user ID' },
            ]}
          />
          {useUserId ? (
            <FormField label="User ID" required>
              <Input
                aria-label="User ID"
                placeholder="Enter account UUID"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                required
              />
            </FormField>
          ) : (
            <FormField label="Staff Email" required>
              <Input
                type="email"
                aria-label="Staff Email"
                placeholder="name@example.com"
                autoComplete="off"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                maxLength={254}
              />
            </FormField>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Role" required>
              <Dropdown
                fullWidth
                ariaLabel="Staff role"
                value={role}
                onChange={(v) => setRole(v as RoleGrant)}
                options={[
                  ...(vm.canReadOrg
                    ? [{ label: 'Organization Admin', value: 'OrgAdmin' }]
                    : []),
                  { label: 'Store Manager', value: 'StoreManager' },
                  { label: 'Store Staff', value: 'StoreStaff' },
                ]}
              />
            </FormField>
            <FormField label="Store access" required={role !== 'OrgAdmin'}>
              <Dropdown
                fullWidth
                ariaLabel="Store access"
                placeholder="Select a store"
                value={role === 'OrgAdmin' ? 'all' : (selectedStore?.id ?? '')}
                onChange={setStoreId}
                disabled={role === 'OrgAdmin'}
                options={
                  role === 'OrgAdmin'
                    ? [{ label: 'All stores', value: 'all' }]
                    : vm.stores.map(({ id, name }) => ({
                        label: name,
                        value: id,
                      }))
                }
              />
            </FormField>
          </div>
          {noStore && (
            <p role="status" className="typo-caption">
              A store is required for this role.
            </p>
          )}
          {!useUserId && import.meta.env.DEV && (
            <p className="typo-caption">
              With development link logging enabled, the invitation URL appears
              in the backend console.
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => vm.setUserModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={vm.busy || noStore}>
              {vm.busy
                ? useUserId
                  ? 'Granting access…'
                  : 'Creating invitation…'
                : useUserId
                  ? 'Grant Access'
                  : 'Send Invitation'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
