'use client';

import React from 'react';
import { Prospect, ProspectStatus } from '@/types/sales-support';

interface ProspectSummaryCardProps {
  prospect: Prospect;
  onClick: (prospect: Prospect) => void;
  onToggleSelect?: (id: string) => void;
  isSelected?: boolean;
  isHighlighted?: boolean;
}

const ProspectSummaryCard: React.FC<ProspectSummaryCardProps> = ({ prospect, onClick, onToggleSelect, isSelected, isHighlighted }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-rose-600 bg-rose-50 border-rose-100';
  };

  const getStatusLabel = (status: ProspectStatus) => {
    const labels: Record<ProspectStatus, string> = {
      [ProspectStatus.NEW]: '신규 발굴',
      [ProspectStatus.QUALIFIED]: '검토 완료',
      [ProspectStatus.CONTACTED]: '연락 중',
      [ProspectStatus.REJECTED]: '제외됨',
    };
    return labels[status];
  };

  return (
    <div className={`relative bg-white p-4 rounded-xl border transition-all cursor-pointer group flex flex-col h-full ${
      isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg z-10'
      : isHighlighted ? 'border-indigo-400 ring-4 ring-indigo-500/10 bg-indigo-50/10 shadow-md scale-[1.02] z-10'
      : 'border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md'
    }`}>
      <div className="flex justify-between items-start mb-3">
        {onToggleSelect && (
          <div onClick={(e) => { e.stopPropagation(); onToggleSelect(prospect.id); }} className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-slate-50 border-slate-200 hover:border-indigo-400'}`}>
            {isSelected && (
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
        )}
        <div className={`px-2.5 py-1 rounded-full border text-[10px] font-bold shrink-0 ${getScoreColor(prospect.fitScore)}`}>
          적합도: {prospect.fitScore}%
        </div>
      </div>

      <div onClick={() => onClick(prospect)} className="flex-1 min-w-0">
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate mb-1">{prospect.companyName}</h3>
        <p className="text-xs text-slate-500 truncate mb-4">{prospect.industry} • {prospect.region}</p>
        <div className="space-y-2">
          <div className="flex items-center text-[11px] text-slate-600">
            <span className="font-bold text-slate-400 mr-2 shrink-0">매출</span>
            <span className="truncate">{prospect.revenue}</span>
          </div>
          <div className="flex items-center text-[11px] text-slate-600">
            <span className="font-bold text-slate-400 mr-2 shrink-0">핵심</span>
            <span className="truncate">{prospect.keyProducts.slice(0, 2).join(', ')}</span>
          </div>
        </div>
      </div>

      <div onClick={() => onClick(prospect)} className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-bold uppercase">{getStatusLabel(prospect.status)}</span>
        <div className="flex items-center text-xs text-indigo-600 font-semibold group-hover:translate-x-1 transition-transform">
          상세보기
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default ProspectSummaryCard;
