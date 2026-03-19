'use client';

import { SalesSupportProvider } from '@/contexts/SalesSupportContext';

export default function SalesSupportLayout({ children }: { children: React.ReactNode }) {
  return <SalesSupportProvider>{children}</SalesSupportProvider>;
}
