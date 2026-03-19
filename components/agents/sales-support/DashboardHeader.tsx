'use client';

import React from 'react';
import { User } from '@/types/sales-support';

interface DashboardHeaderProps {
  user: User | null;
  onSettings?: () => void;
  onLogout?: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user, onSettings, onLogout }) => {
  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onLogout) onLogout();
  };

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Sales Prospect AI</h1>
          <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest flex items-center">
            {user ? `${user.name}'s Workspace` : 'Enterprise Sales Intelligence'}
            <span className="w-1 h-1 bg-indigo-200 rounded-full mx-2"></span>
            Private DB Mode
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        {user && (
          <div className="flex items-center space-x-5">
            <div className="flex items-center space-x-3 border-r border-slate-100 pr-5">
              <div className="text-right">
                <p className="text-sm font-black text-slate-900 leading-none mb-1">{user.name}</p>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase rounded-md border border-indigo-100">
                  {user.role}
                </span>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 border border-slate-200 text-sm shadow-inner overflow-hidden">
                {user.name.charAt(0)}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onSettings}
                className={`p-2.5 rounded-xl transition-all cursor-pointer active:scale-95 ${
                  onSettings
                  ? 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                  : 'text-slate-200 cursor-not-allowed'
                }`}
                title={onSettings ? "관리자 시스템 설정" : "영업 계정 권한"}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleLogoutClick}
                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer active:scale-95"
                title="로그아웃"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default DashboardHeader;
