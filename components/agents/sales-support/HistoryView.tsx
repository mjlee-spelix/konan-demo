'use client';

import React, { useState, useMemo } from 'react';
import { SavedSession } from '@/types/sales-support';

interface HistoryViewProps {
  sessions: SavedSession[];
  onSelectSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ sessions, onSelectSession, onDeleteSession }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = useMemo(() => {
    if (!searchTerm.trim()) return sessions;
    const term = searchTerm.toLowerCase();
    return sessions.filter(s =>
      s.segment.toLowerCase().includes(term) ||
      s.location.toLowerCase().includes(term)
    );
  }, [sessions, searchTerm]);

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">영업 캠페인 DB</h3>
          <p className="text-slate-500 font-medium mt-1">저장된 {sessions.length}개의 발굴 이력을 관리하고 키워드로 검색하세요.</p>
        </div>

        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="캠페인 키워드 또는 지역 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {filteredSessions.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 pb-20">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className="bg-white border border-slate-200 rounded-[2rem] p-8 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-50/50 transition-all flex flex-col lg:flex-row lg:items-center justify-between group cursor-pointer"
              onClick={() => onSelectSession(session)}
            >
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase rounded-full border border-indigo-100">
                    {session.prospectCount || session.prospects.length}개 잠재 고객
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {formatDate(session.timestamp)} 저장
                  </span>
                </div>
                <h4 className="text-xl font-black text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                  {session.segment}
                </h4>
                <div className="flex items-center text-slate-500 font-medium">
                  <svg className="w-3.5 h-3.5 mr-1.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  <span className="text-xs">{session.location}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 mt-6 lg:mt-0">
                <button
                  onClick={(e) => { e.stopPropagation(); onSelectSession(session); }}
                  className="px-8 py-3.5 bg-slate-900 text-white text-xs font-black uppercase rounded-2xl hover:bg-slate-800 shadow-lg active:scale-95 transition-all"
                >
                  데이터 불러오기
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                  className="p-3.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                  title="삭제"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-40 bg-white rounded-[3rem] border border-slate-200 shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900">검색된 캠페인이 없습니다</h3>
          <p className="text-slate-500 mt-2">다른 검색어를 입력하거나, 새로운 영업 대상을 발굴해 저장해 보세요.</p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-6 px-6 py-2.5 bg-indigo-600 text-white text-xs font-black rounded-xl hover:bg-indigo-700"
            >
              검색어 초기화
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default HistoryView;
