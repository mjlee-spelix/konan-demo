'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DemoItem } from '@/types';
import WorkflowView from './WorkflowView';

interface WorkflowModalProps {
  item: DemoItem;
  isOpen: boolean;
  onClose: () => void;
}

export default function WorkflowModal({ item, isOpen, onClose }: WorkflowModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-[90vw] h-[85vh] max-w-7xl bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
          <h3 className="font-bold text-slate-800">{item.title} — Workflow</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-hidden p-4">
          <WorkflowView data={item} isAgent={true} />
        </div>
      </div>
    </div>
  );
}
