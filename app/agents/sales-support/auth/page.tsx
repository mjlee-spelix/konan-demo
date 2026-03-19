'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import AuthView from '@/components/agents/sales-support/AuthView';

export default function AuthPage() {
  const { currentUser, login, register, allUsers } = useSalesSupport();
  const router = useRouter();

  useEffect(() => {
    if (currentUser) {
      router.replace('/agents/sales-support/dashboard');
    }
  }, [currentUser, router]);

  if (currentUser) return null;

  return (
    <AuthView
      onLogin={async (user) => {
        await login(user);
        router.push('/agents/sales-support/dashboard');
      }}
      onRegister={register}
      allUsers={allUsers}
    />
  );
}
