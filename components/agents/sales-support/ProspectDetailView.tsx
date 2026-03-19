'use client';

import React, { useState } from 'react';
import { Prospect, ProspectStatus, ScoreMetric } from '@/types/sales-support';

interface ProspectDetailViewProps {
  prospect: Prospect;
  onStatusChange: (id: string, status: ProspectStatus) => void;
}

const ProspectDetailView: React.FC<ProspectDetailViewProps> = ({ prospect, onStatusChange }) => {
  const [selectedMetric, setSelectedMetric] = useState<ScoreMetric | null>(null);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-rose-600 bg-rose-50 border-rose-100';
  };

  const getMetricBarColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getStatusLabel = (status: ProspectStatus) => {
    const labels: Record<ProspectStatus, string> = {
      [ProspectStatus.NEW]: '신규 발굴',
      [ProspectStatus.QUALIFIED]: '영업 대상 확정',
      [ProspectStatus.CONTACTED]: '컨택 중',
      [ProspectStatus.REJECTED]: '영업 제외',
    };
    return labels[status];
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('클립보드에 복사되었습니다.');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 relative">

      {/* 상세 근거 및 참고 자료 팝업 모달 (상세 지표용) */}
      {selectedMetric && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh]">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
              <div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">AI 분석 및 근거 데이터</h3>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">{selectedMetric.label}</p>
              </div>
              <button
                onClick={() => setSelectedMetric(null)}
                className="p-3 text-slate-400 hover:text-slate-900 hover:bg-white rounded-full transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-10 overflow-y-auto custom-scrollbar flex-1">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">평가 점수</span>
                <span className={`text-2xl font-black ${getScoreColor(selectedMetric.score)} px-4 py-1 rounded-2xl border`}>
                  {selectedMetric.score} / 100
                </span>
              </div>

              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-8">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${getMetricBarColor(selectedMetric.score)}`}
                  style={{ width: `${selectedMetric.score}%` }}
                ></div>
              </div>

              <div className="space-y-4 mb-10">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-indigo-500 pl-3">AI 분석 총평</label>
                <div className="bg-indigo-50/30 p-6 rounded-3xl border border-indigo-100/50">
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {selectedMetric.description}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">참고 자료 및 데이터 요약</label>

                {selectedMetric.references && selectedMetric.references.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4">
                    {selectedMetric.references.map((ref, idx) => (
                      <div key={idx} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all group">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="text-sm font-black text-slate-800 group-hover:text-emerald-700 transition-colors">
                            {ref.title}
                          </h5>
                          {ref.url && (
                            <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-emerald-500">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {ref.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                    <p className="text-xs text-slate-400 font-bold">참조된 세부 원문 자료가 없습니다.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-10 py-6 bg-slate-900 border-t border-slate-800 flex justify-end">
              <button onClick={() => setSelectedMetric(null)} className="px-8 py-3 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-indigo-700 transition-all">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">{prospect.companyName}</h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-500">
              <span className="flex items-center text-sm">
                <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                {prospect.industry}
              </span>
              <span className="flex items-center text-sm">
                <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {prospect.headquarters}
              </span>
              <span className={`px-3 py-0.5 rounded-full border text-xs font-bold ${getScoreColor(prospect.fitScore)}`}>
                적합도: {prospect.fitScore}%
              </span>
            </div>
          </div>
          <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl shadow-lg">
            <span className="text-[10px] font-bold uppercase block opacity-80 mb-1">최근 연매출</span>
            <span className="text-xl font-bold">{prospect.revenue}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-12">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">영업 적합도 상세 지표</h4>
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded">지표 클릭 시 상세 출처 확인</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prospect.fitScoreBreakdown.map((metric, i) => (
                  <button key={i} onClick={() => setSelectedMetric(metric)} className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-50 transition-all text-left group">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[13px] font-black text-slate-700 group-hover:text-indigo-600 transition-colors">{metric.label}</span>
                      <span className={`text-sm font-black ${getScoreColor(metric.score)}`}>{metric.score}점</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-3">
                      <div className={`h-full rounded-full ${getMetricBarColor(metric.score)}`} style={{ width: `${metric.score}%` }}></div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{metric.description}</p>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">AI 영업 전략 총평</h4>
              <div className="bg-indigo-50/50 p-8 rounded-3xl border border-indigo-100/50 relative">
                <p className="text-slate-800 leading-relaxed text-lg italic mb-6">
                  &quot;{prospect.reasoning.content}&quot;
                </p>
                {prospect.reasoning.references && prospect.reasoning.references.length > 0 && (
                  <div className="pt-4 border-t border-indigo-100/50">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-2">분석 근거 소스</span>
                    <div className="flex flex-wrap gap-3">
                      {prospect.reasoning.references.map((ref, idx) => (
                        <a key={idx} href={ref.url} target="_blank" rel="noopener noreferrer" className="flex items-center px-3 py-1.5 bg-white border border-indigo-100 rounded-xl text-[10px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all group">
                          <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          {ref.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">신규 사업 및 신제품 동향</h4>
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-slate-700 leading-relaxed mb-6 font-medium">
                  {prospect.newStrategicInfo.content}
                </p>
                {prospect.newStrategicInfo.references && prospect.newStrategicInfo.references.length > 0 && (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">관련 보도 및 공시 자료</span>
                    <div className="space-y-2">
                      {prospect.newStrategicInfo.references.map((ref, idx) => (
                        <a key={idx} href={ref.url} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-indigo-600 hover:text-indigo-800 hover:underline">
                          <svg className="w-3.5 h-3.5 mr-2 shrink-0 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                          <span className="truncate">{ref.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section>
              <h4 className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">최근 주요 소식</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prospect.recentNews.map((news, i) => (
                  <div key={i} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/30 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between group">
                    <div>
                      <h5 className="text-base font-bold text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{news.headline}</h5>
                      <p className="text-xs text-slate-500 leading-relaxed mb-4">{news.summary}</p>
                    </div>
                    {news.url && (
                      <a href={news.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black text-indigo-600 uppercase flex items-center hover:underline">
                        뉴스 원문보기
                        <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-5 bg-indigo-600 flex items-center justify-between">
                <h4 className="text-xs font-black text-white uppercase tracking-widest">영업 컨택 인텔리전스</h4>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>

              <div className="p-2 space-y-1 bg-slate-50">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all flex items-center group">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mr-4 shrink-0 group-hover:bg-indigo-100 transition-colors">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">담당 부서</p>
                    <p className="text-[15px] font-black text-slate-800 truncate">{prospect.contactInfo.department}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all flex items-center group">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mr-4 shrink-0 group-hover:bg-indigo-100 transition-colors">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">핵심 담당자</p>
                    <p className="text-[15px] font-black text-slate-800 truncate">{prospect.contactInfo.contactPerson}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-indigo-100/50 hover:border-indigo-300 transition-all flex items-center group relative shadow-sm">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mr-4 shrink-0 shadow-md shadow-indigo-100">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0 pr-8">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter mb-0.5">연락처 / 채널</p>
                    <p className="text-[15px] font-black text-slate-900 truncate">{prospect.contactInfo.phoneOrEmail}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(prospect.contactInfo.phoneOrEmail)}
                    className="absolute right-4 p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="복사하기"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">영업 관리 파라미터</h4>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">예상 수요 규모</span>
                  <span className="text-sm font-bold text-slate-700">{prospect.potentialVolume}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">영업 프로세스 단계</span>
                  <select
                    value={prospect.status}
                    onChange={(e) => onStatusChange(prospect.id, e.target.value as ProspectStatus)}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-indigo-600 focus:outline-none"
                  >
                    {Object.values(ProspectStatus).map(s => (
                      <option key={s} value={s}>{getStatusLabel(s)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">활용 주요 제품</span>
                  <div className="flex flex-wrap gap-2">
                    {prospect.keyProducts.map((p, i) => (
                      <span key={i} className="px-3 py-1 bg-white border border-indigo-100 text-indigo-700 text-[11px] font-medium rounded-lg">{p}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProspectDetailView;
