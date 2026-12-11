import { useState } from 'react';
import { Badge, Card, PageHeader, Tabs } from '@/components';
import { useAccess } from '@/modules/access';

const PERMISSION_SECTIONS = [
  {
    id: 'tables',
    title: 'Tables & Inventory',
    items: [
      { key: 'read:Table', label: 'View Seat Map & Tables' },
      { key: 'manage:Table', label: 'Create, Edit, Block Tables & Pricing' },
    ],
  },
  {
    id: 'bookings',
    title: 'Bookings & Matchmaking',
    items: [
      { key: 'read:Booking', label: 'View Bookings' },
      { key: 'create:Booking', label: 'Create / Allot Bookings' },
      { key: 'update:Booking', label: 'Check-in, Cancel & Record Payment' },
      { key: 'manage:Booking', label: 'Full Booking & Override Control' },
    ],
  },
  {
    id: 'events',
    title: 'Events & Ticketing',
    items: [
      { key: 'manage:Event', label: 'Create, Publish, Cancel & Book Events' },
    ],
  },
  {
    id: 'customers',
    title: 'Customers & Reports',
    items: [
      { key: 'read:Customer', label: 'View Customer Profiles & Wallets' },
      { key: 'read:Report', label: 'View & Export Reports' },
    ],
  },
  {
    id: 'admin',
    title: 'Organization, Store & Users',
    items: [
      { key: 'read:Store', label: 'View Store Details' },
      { key: 'manage:Store', label: 'Manage Store Settings' },
      { key: 'manage:Organization', label: 'Manage Organization' },
      { key: 'manage:User', label: 'Manage Users & Roles' },
    ],
  },
];

export default function RolesPermissionsScreen() {
  const vm = useAccess();
  const [selectedRoleId, setSelectedRoleId] = useState('');

  const activeRole =
    vm.roles.find((r) => r.id === selectedRoleId) ?? vm.roles[0];

  const sections = PERMISSION_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(({ key }) =>
      activeRole?.availablePermissions.includes(key),
    ),
  }));
  const otherPermissions =
    activeRole?.availablePermissions.filter(
      (key) =>
        !sections.some((section) =>
          section.items.some((item) => item.key === key),
        ),
    ) ?? [];
  const permissionSections = [
    ...sections,
    {
      id: 'additional',
      title: 'Additional Permissions',
      items: otherPermissions.map((key) => ({
        key,
        label: key.replace(':', ' · '),
      })),
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        subtitle="Select a role and toggle permissions section-wise."
      />

      <Tabs
        value={activeRole?.id ?? ''}
        onChange={setSelectedRoleId}
        options={vm.roles.map((r) => ({
          id: r.id,
          label: r.role,
          badge: r.permissions.length,
        }))}
      />

      {activeRole && (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="typo-h3">{activeRole.role}</h3>
              <p className="typo-caption">{activeRole.description}</p>
            </div>
            <Badge tone="accent">{activeRole.scope} Scope</Badge>
          </Card>

          <div className="space-y-4">
            {permissionSections.map((section) => (
              <Card key={section.id} className="space-y-3">
                <h4 className="typo-label text-[var(--color-primary)]">
                  {section.title}
                </h4>
                <div className="divide-y divide-[var(--border-default)] rounded-[var(--radius-md)] border border-[var(--border-default)]">
                  {section.items.map((item) => {
                    const enabled = activeRole.permissions.includes(item.key);
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">
                            {item.label}
                          </p>
                          <p className="typo-caption typo-mono">{item.key}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          disabled={
                            !vm.canManage ||
                            vm.busy ||
                            activeRole.role === 'OrgOwner'
                          }
                          onClick={() =>
                            vm.toggleRolePermission(activeRole.id, item.key)
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                            enabled
                              ? 'border-[var(--color-primary)] bg-[var(--color-primary)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-muted)]'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                              enabled ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
