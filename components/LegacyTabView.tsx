'use client';

import React from 'react';
import { LEGACY_LIST } from '@/data/legacy';
import WorkflowView from './WorkflowView';

interface LegacyTabViewProps {
  selectedId: string | null;
  onSelectId: (id: string) => void;
}

export default function LegacyTabView({ selectedId, onSelectId }: LegacyTabViewProps) {
  const selectedItem = LEGACY_LIST.find(item => item.id === selectedId);

  return (
    <div className="absolute inset-0 py-[2%] px-[2%] bg-slate-50 overflow-y-auto custom-scrollbar">
      <div className="w-full flex flex-col h-full animate-fade-in">
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2 shrink-0">
          {LEGACY_LIST.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectId(item.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-800 text-white border-slate-800 shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <Icon size={18} className={isSelected ? 'text-slate-300' : 'text-slate-400'} />
                <span className="font-semibold text-sm">{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
           {selectedItem && <WorkflowView data={selectedItem} isAgent={false} />}
        </div>
      </div>
    </div>
  );
}
