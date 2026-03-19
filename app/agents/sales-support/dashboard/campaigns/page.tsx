'use client';

import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import HistoryView from '@/components/agents/sales-support/HistoryView';

export default function CampaignsPage() {
  const { currentUser, savedSessions, deleteSession } = useSalesSupport();
  const router = useRouter();

  if (!currentUser) return null;

  const userSessions = savedSessions.filter(s => s.userId === currentUser.id);

  return (
    <HistoryView
      sessions={userSessions}
      onSelectSession={(session) => router.push(`/agents/sales-support/dashboard/campaigns/${session.id}`)}
      onDeleteSession={deleteSession}
    />
  );
}
