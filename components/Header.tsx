'use client';

import React from 'react';
import { ArrowLeft, Network } from 'lucide-react';
import type { DemoItem } from '@/types';

interface HeaderProps {
  activeTab: 'agent' | 'legacy';
  selectedItem?: DemoItem;
  onBack?: () => void;
  onOpenWorkflow?: () => void;
}

export default function Header({
  activeTab,
  selectedItem,
  onBack,
  onOpenWorkflow,
}: HeaderProps) {
  // 상세 모드
  if (selectedItem) {
    return (
      <header className="bg-white px-8 py-5 border-b border-slate-200 flex justify-between items-center z-10 shrink-0 shadow-sm">
        <div className="flex items-center gap-4">
          <div>
            <h3 className="text-2xl font-bold text-slate-800">{selectedItem.title}</h3>
            <p className="text-sm text-slate-500 mt-1">{selectedItem.desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenWorkflow}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm"
          >
            <Network size={14} />
            Workflow
          </button>
          <button
            onClick={onBack}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center gap-2 text-sm font-medium shadow-sm"
          >
            <ArrowLeft size={16} /> 목록으로
          </button>
        </div>
      </header>
    );
  }

  // 그리드 모드 (기존)
  const title = activeTab === 'agent' ? 'Agent' : 'Legacy';
  const subtitle = activeTab === 'agent'
    ? 'Dify/n8n 기반의 Agent 워크플로우를 체험해보세요.'
    : '기존 시스템의 워크플로우를 n8n으로 확인해보세요.';

  return (
    <header className="bg-white px-8 py-5 border-b border-slate-200 flex justify-between items-center z-10 shrink-0 shadow-sm">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>
    </header>
  );
}
