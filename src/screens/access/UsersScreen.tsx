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
  type DataTableColumn,
} from '@/components';
import { useAccess } from '@/modules/access';
import type {
  StaffRoleName,
  StaffUserRecord,
} from '@/utils/data/access/users/accessData';

export default function UsersScreen() {
  const vm = useAccess();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRoleName>('StoreStaff');
  const [storeScope, setStoreScope] = useState('Downtown Parlor');

  const handleCreate = () => {
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    vm.addUser({ name, email, phone, role, storeScope });
    setName('');
    setEmail('');
    setPhone('');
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
          onClick={() => vm.toggleUserStatus(u.id)}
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
          <Button size="sm" onClick={() => vm.setUserModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add User
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={vm.users}
        rowKey={(u) => u.id}
        stickyHeader
        pageSize={8}
        searchPlaceholder="Search user name, email, or role..."
        searchKeys={['name', 'email', 'role', 'storeScope']}
      />

      <Modal
        open={vm.userModalOpen}
        onClose={() => vm.setUserModalOpen(false)}
        title="Add Staff User"
        subtitle="Assign a role and store scope for the new user."
      >
        <div className="space-y-4">
          <FormField label="Full Name" required>
            <Input
              type="text"
              placeholder="e.g. Priya Nair"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Email" required>
              <Input
                type="email"
                placeholder="priya@mahjeri.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormField>
            <FormField label="Phone">
              <Input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Role">
              <Dropdown
                fullWidth
                value={role}
                onChange={(v) => setRole(v as StaffRoleName)}
                options={[
                  { label: 'OrgOwner', value: 'OrgOwner' },
                  { label: 'OrgAdmin', value: 'OrgAdmin' },
                  { label: 'StoreManager', value: 'StoreManager' },
                  { label: 'StoreStaff', value: 'StoreStaff' },
                ]}
              />
            </FormField>
            <FormField label="Store Scope">
              <Dropdown
                fullWidth
                value={storeScope}
                onChange={setStoreScope}
                options={[
                  { label: 'All Stores', value: 'All Stores' },
                  { label: 'Downtown Parlor', value: 'Downtown Parlor' },
                ]}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => vm.setUserModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleCreate}>
              Save User
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
