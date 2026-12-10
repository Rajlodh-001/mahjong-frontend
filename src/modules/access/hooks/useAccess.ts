import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  INITIAL_ROLES_PERMISSIONS,
  INITIAL_STAFF_USERS,
  type RolePermissionEntry,
  type StaffRoleName,
  type StaffUserRecord,
} from '@/utils/data/access/users/accessData';

export function useAccess() {
  const [users, setUsers] = useState<StaffUserRecord[]>(INITIAL_STAFF_USERS);
  const [roles, setRoles] = useState<RolePermissionEntry[]>(
    INITIAL_ROLES_PERMISSIONS,
  );
  const [userModalOpen, setUserModalOpen] = useState(false);

  const addUser = (payload: {
    name: string;
    email: string;
    phone: string;
    role: StaffRoleName;
    storeScope: string;
  }) => {
    setUsers((prev) => [
      {
        id: `u-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        role: payload.role,
        storeScope: payload.storeScope,
        status: 'Active',
      },
      ...prev,
    ]);
    setUserModalOpen(false);
    toast.success(`User "${payload.name.trim()}" added`);
  };

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Disabled' : 'Active' }
          : u,
      ),
    );
    toast.success('User status updated');
  };

  const toggleRolePermission = (roleId: string, perm: string) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.permissions.includes(perm);
        return {
          ...r,
          permissions: exists
            ? r.permissions.filter((p) => p !== perm)
            : [...r.permissions, perm],
        };
      }),
    );
    toast.success('Role permissions updated');
  };

  return {
    users,
    roles,
    userModalOpen,
    setUserModalOpen,
    addUser,
    toggleUserStatus,
    toggleRolePermission,
  };
}
