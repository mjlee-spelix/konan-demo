'use client';

import { Suspense } from 'react';
import { useState, useEffect, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import ProspectDetailView from '@/components/agents/sales-support/ProspectDetailView';
import { Prospect, ProspectStatus } from '@/types/sales-support';

function ProspectDetailContent({ id }: { id: string }) {
  const { prospects, setProspects, savedSessions } = useSalesSupport();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');

  const [fetchedProspect, setFetchedProspect] = useState<Prospect | null>(null);
  const [loading, setLoading] = useState(false);

  // Search in both live prospects and saved sessions
  let localProspect = prospects.find(p => p.id === id);
  if (!localProspect) {
    for (const session of savedSessions) {
      localProspect = session.prospects.find(p => p.id === id);
      if (localProspect) break;
    }
  }

  useEffect(() => {
    if (localProspect || !sessionId) return;
    setLoading(true);
    fetch(`/api/sales-support/sessions/${sessionId}`)
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(session => {
        const found = session.prospects?.find((p: Prospect) => p.id === id);
        setFetchedProspect(found || null);
      })
      .catch(() => setFetchedProspect(null))
      .finally(() => setLoading(false));
  }, [id, sessionId, localProspect]);

  const prospect = localProspect || fetchedProspect;

  if (loading) {
    return (
      <div className="py-48 text-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-slate-500 font-medium">고객 데이터 로딩 중...</p>
      </div>
    );
  }

  if (!prospect) {
    return (
      <div className="py-48 text-center">
        <h3 className="text-2xl font-black text-slate-900">잠재 고객을 찾을 수 없습니다</h3>
        <button onClick={() => router.back()} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold">
          돌아가기
        </button>
      </div>
    );
  }

  const handleStatusChange = (prospectId: string, status: ProspectStatus) => {
    setProspects(prev => prev.map(p => p.id === prospectId ? { ...p, status } : p));
  };

  return (
    <ProspectDetailView
      prospect={prospect}
      onStatusChange={handleStatusChange}
    />
  );
}

export default function ProspectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <Suspense>
      <ProspectDetailContent id={id} />
    </Suspense>
  );
}
