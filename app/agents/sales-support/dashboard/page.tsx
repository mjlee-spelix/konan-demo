'use client';

import { useRouter } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import ProspectSummaryCard from '@/components/agents/sales-support/ProspectSummaryCard';

export default function DashboardPage() {
  const {
    currentUser, prospects, isSearching, searchProgress, error,
    selectedIds, toggleSelect, saveSelected
  } = useSalesSupport();
  const router = useRouter();

  if (!currentUser) return null;

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">영업 인텔리전스</h2>
          <p className="text-slate-500 font-medium mt-1">AI가 선별한 {currentUser.name}님을 위한 잠재 타겟 리스트</p>
        </div>
        {prospects.length > 0 && (
          <button
            onClick={saveSelected}
            disabled={selectedIds.size === 0 || isSearching || !currentUser.permissions.canSave}
            className={`px-6 py-3 font-black text-sm rounded-2xl transition-all ${
              selectedIds.size > 0 && !isSearching && currentUser.permissions.canSave
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
            }`}
          >
            {!currentUser.permissions.canSave ? 'DB 저장 권한 없음' : selectedIds.size > 0 ? `${selectedIds.size}개사 내 DB 저장` : '저장할 대상 선택'}
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
          <p className="text-sm font-bold text-rose-700">{error}</p>
        </div>
      )}

      {isSearching ? (
        <div className="py-32 flex flex-col items-center">
          <div className="w-24 h-24 relative mb-8">
            <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>
          <h3 className="text-2xl font-black text-slate-900">글로벌 시장 분석 중...</h3>
          <p className="text-slate-400 mt-2 font-bold uppercase tracking-widest">{searchProgress.toFixed(0)}% Complete</p>
        </div>
      ) : prospects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-24">
          {prospects.map(p => (
            <ProspectSummaryCard
              key={p.id}
              prospect={p}
              onClick={() => router.push(`/agents/sales-support/dashboard/prospect/${p.id}`)}
              onToggleSelect={toggleSelect}
              isSelected={selectedIds.has(p.id)}
            />
          ))}
        </div>
      ) : (
        <div className="py-48 text-center bg-white rounded-[3rem] border border-slate-200 shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2.5"/>
            </svg>
          </div>
          <h3 className="text-2xl font-black text-slate-900">개별 발굴 에이전트 대기 중</h3>
          <p className="text-slate-500 mt-2">왼쪽에서 타겟 산업군을 입력하여 나만의 영업 기회를 찾아보세요.</p>
        </div>
      )}
    </>
  );
}
