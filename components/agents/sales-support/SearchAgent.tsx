'use client';

import React, { useState, useEffect } from 'react';

interface SearchAgentProps {
  onSearch: (segment: string, location: string, count: number) => void;
  isSearching: boolean;
}

const SearchAgent: React.FC<SearchAgentProps> = ({ onSearch, isSearching }) => {
  const [segment, setSegment] = useState(() =>
    (typeof window !== 'undefined' && localStorage.getItem('alu_last_segment')) || '자동차 부품 (EV 배터리 케이스 등)'
  );
  const [location, setLocation] = useState(() =>
    (typeof window !== 'undefined' && localStorage.getItem('alu_last_location')) || '대한민국, 유럽, 북미'
  );
  const [count, setCount] = useState(() =>
    (typeof window !== 'undefined' && Number(localStorage.getItem('alu_last_count'))) || 20
  );

  useEffect(() => { localStorage.setItem('alu_last_segment', segment); }, [segment]);
  useEffect(() => { localStorage.setItem('alu_last_location', location); }, [location]);
  useEffect(() => { localStorage.setItem('alu_last_count', count.toString()); }, [count]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(segment, location, count);
  };

  const handleReset = () => {
    if (window.confirm("설정값을 기본값으로 초기화하시겠습니까?")) {
      setSegment('자동차 부품 (EV 배터리 케이스 등)');
      setLocation('대한민국, 유럽, 북미');
      setCount(20);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit sticky top-24">
      <div className="mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-slate-900">AI 영업 에이전트 설정</h2>
        </div>
        <div className="flex justify-end -mt-1">
          <button onClick={handleReset} className="text-[10px] font-black text-slate-300 hover:text-indigo-500 uppercase tracking-widest transition-colors" title="기본값으로 초기화">
            Reset
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-tighter">타겟 산업 / 제품군</label>
          <input type="text" value={segment} onChange={(e) => setSegment(e.target.value)} placeholder="예: 전기차 배터리 냉각판 생산 업체" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-tighter">지역 범위</label>
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="예: 대한민국 경기도, 베트남 하노이" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-tighter">발굴 목표 고객 수 (5~50)</label>
          <div className="flex items-center space-x-3">
            <input type="number" min="5" max="50" value={count} onChange={(e) => setCount(parseInt(e.target.value) || 5)} className="w-24 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" />
            <span className="text-sm font-bold text-slate-500">기업 발굴</span>
          </div>
        </div>
        <button type="submit" disabled={isSearching} className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 flex items-center justify-center space-x-2 transition-all ${isSearching ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]'}`}>
          {isSearching ? (
            <>
              <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>분석 중...</span>
            </>
          ) : (
            <span>잠재 고객 발굴 시작</span>
          )}
        </button>
      </form>

      <div className="mt-8 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
        <h3 className="text-xs font-bold text-indigo-700 uppercase mb-1">Agent Capability</h3>
        <p className="text-[11px] text-indigo-600 leading-relaxed">
          SearXNG 웹 검색을 통해 국내외 최신 산업 동향, 기업 정보를 실시간으로 수집하고 잠재 고객을 분석합니다. 입력된 설정값은 자동으로 저장됩니다.
        </p>
      </div>
    </div>
  );
};

export default SearchAgent;
