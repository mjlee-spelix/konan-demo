'use client';

import React, { Suspense } from 'react';
import type { DemoItem } from '@/types';
import { agentUIRegistry, defaultAgentUI } from './agents/registry';

interface AgentDetailViewProps {
  item: DemoItem;
}

function LoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center text-slate-400">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
        <span className="text-sm">로딩 중...</span>
      </div>
    </div>
  );
}

export default function AgentDetailView({ item }: AgentDetailViewProps) {
  const AgentUI = agentUIRegistry[item.id] ?? defaultAgentUI;

  const renderUI = () => {
    if (item.previewUrl) {
      return (
        <iframe
          src={item.previewUrl}
          className="w-full h-full border-none"
          title={item.title}
        />
      );
    }

    return (
      <Suspense fallback={<LoadingFallback />}>
        <AgentUI />
      </Suspense>
    );
  };

  return (
    <div className="w-full h-full p-4 bg-slate-50 overflow-hidden animate-fade-in">
      <div className="w-full h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {renderUI()}
      </div>
    </div>
  );
}
