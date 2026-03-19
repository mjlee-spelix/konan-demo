'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import CampaignManagerView from '@/components/agents/sales-support/CampaignManagerView';
import { SavedSession } from '@/types/sales-support';

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { currentUser, savedSessions, saveSessionUpdates } = useSalesSupport();
  const router = useRouter();
  const [fullSession, setFullSession] = useState<SavedSession | null>(null);
  const [loading, setLoading] = useState(true);

  const baseSession = savedSessions.find(s => s.id === id);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/sales-support/sessions/${id}`)
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(data => setFullSession(data))
      .catch(() => setFullSession(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (!currentUser) return null;

  if (loading) {
    return (
      <div className="py-48 text-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-slate-500 font-medium">캠페인 데이터 로딩 중...</p>
      </div>
    );
  }

  const session = fullSession || baseSession;

  if (!session) {
    return (
      <div className="py-48 text-center">
        <h3 className="text-2xl font-black text-slate-900">캠페인을 찾을 수 없습니다</h3>
        <button onClick={() => router.push('/agents/sales-support/dashboard/campaigns')} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold">
          캠페인 목록으로
        </button>
      </div>
    );
  }

  return (
    <CampaignManagerView
      session={session}
      onSaveSession={saveSessionUpdates}
      onViewDetail={(prospect) => router.push(`/agents/sales-support/dashboard/prospect/${prospect.id}?sessionId=${id}`)}
      userPermissions={currentUser.permissions}
      currentUserId={currentUser.id}
    />
  );
}
