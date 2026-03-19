'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSalesSupport } from '@/contexts/SalesSupportContext';
import SearchAgent from '@/components/agents/sales-support/SearchAgent';
import { UserRole } from '@/types/sales-support';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, handleSearch, isSearching } = useSalesSupport();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!currentUser) {
      router.replace('/agents/sales-support/auth');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const isSearchTab = pathname === '/agents/sales-support/dashboard';
  const isCampaignList = pathname === '/agents/sales-support/dashboard/campaigns';
  const isCampaignDetail = pathname.startsWith('/agents/sales-support/dashboard/campaigns/');
  const isProspectDetail = pathname.startsWith('/agents/sales-support/dashboard/prospect/');
  const isCampaignTab = isCampaignList || isCampaignDetail;
  const isSubDetail = isCampaignDetail || isProspectDetail;
  const isAdminTab = pathname === '/agents/sales-support/dashboard/admin';

  const handleLogout = () => {
    if (window.confirm('로그아웃 하시겠습니까? 모든 세션 데이터가 초기화됩니다.')) {
      logout();
      router.push('/agents/sales-support/auth');
    }
  };

  return (
    <div className="h-full flex bg-slate-50 font-sans">
      <aside className="w-75 border-r border-slate-200 bg-white flex flex-col hidden lg:flex">
        <div className="p-4 space-y-4 flex-1 overflow-y-auto">
          {isAdminTab || isSubDetail ? (
            <button
              onClick={() => {
                if (isAdminTab) router.push('/agents/sales-support/dashboard');
                else if (isProspectDetail) router.back();
                else router.push('/agents/sales-support/dashboard/campaigns');
              }}
              className="flex items-center text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {isAdminTab ? '돌아가기' : '목록으로'}
            </button>
          ) : (
            <div className="flex bg-slate-100 p-1.5 rounded-2xl">
              <button
                onClick={() => router.push('/agents/sales-support/dashboard')}
                className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${isSearchTab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
              >
                실시간 발굴
              </button>
              <button
                onClick={() => router.push('/agents/sales-support/dashboard/campaigns')}
                className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${isCampaignTab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
              >
                나의 캠페인
              </button>
            </div>
          )}

          {isSearchTab ? (
            <div className={!currentUser.permissions.canSearch ? "opacity-60 grayscale pointer-events-none relative" : ""}>
              {!currentUser.permissions.canSearch && (
                <div className="absolute inset-0 z-10 flex items-center justify-center p-6 text-center">
                  <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-slate-200 shadow-lg">
                    <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <p className="text-[10px] font-black text-slate-900 uppercase">발굴 권한이 제한됨</p>
                  </div>
                </div>
              )}
              <SearchAgent onSearch={handleSearch} isSearching={isSearching} />
            </div>
          ) : isCampaignList ? (
            <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100">
              <h3 className="text-xs font-black text-indigo-700 uppercase mb-2">개인 워크스페이스</h3>
              <p className="text-[11px] text-indigo-600 font-medium">당신이 직접 선별한 가망 고객 리스트입니다. 타인에게 공유되지 않는 독립적인 DB입니다.</p>
            </div>
          ) : null}
        </div>

        <div className="p-4 bg-slate-50/50 border-t border-slate-100 space-y-3">
          {currentUser.role === UserRole.ADMIN && !isAdminTab && (
            <button
              onClick={() => router.push('/agents/sales-support/dashboard/admin')}
              className="w-full py-3.5 px-4 rounded-2xl flex items-center space-x-3 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeWidth="2.5"/>
              </svg>
              <span className="text-xs font-black">계정 및 권한 관리</span>
            </button>
          )}

          <button
            onClick={handleLogout}
            className="w-full py-3.5 px-4 rounded-2xl flex items-center space-x-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeWidth="2.5"/>
            </svg>
            <span className="text-xs font-black">로그아웃</span>
          </button>
        </div>
      </aside>

      <section className="flex-1 p-10 overflow-y-auto">
        {children}
      </section>
    </div>
  );
}
