'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';

export default function SalesSupportPage() {
  const { currentUser } = useSalesSupport();
  const router = useRouter();

  useEffect(() => {
    if (currentUser) {
      router.replace('/agents/sales-support/dashboard');
    } else {
      router.replace('/agents/sales-support/auth');
    }
  }, [currentUser, router]);

  return null;
}
