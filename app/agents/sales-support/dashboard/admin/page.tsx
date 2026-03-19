'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import UserManagementView from '@/components/agents/sales-support/UserManagementView';
import { UserRole } from '@/types/sales-support';

export default function AdminPage() {
  const { currentUser, systemConfig, updateSystemConfig, allUsers, updateUser, deleteUser } = useSalesSupport();
  const router = useRouter();

  useEffect(() => {
    if (currentUser && currentUser.role !== UserRole.ADMIN) {
      router.replace('/agents/sales-support/dashboard');
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== UserRole.ADMIN) return null;

  return (
    <UserManagementView
      config={systemConfig}
      onUpdateConfig={updateSystemConfig}
      users={allUsers}
      onUpdateUser={updateUser}
      onDeleteUser={deleteUser}
    />
  );
}
