'use client';

import React from 'react';
import { Cpu, Server, ChevronLeft, ChevronRight } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'legacy' as const, label: 'Legacy', icon: Server },
  { id: 'agent' as const, label: 'Agent', icon: Cpu },
];

interface SidebarProps {
  activeTab: 'agent' | 'legacy';
  isSidebarOpen: boolean;
  onTabChange: (tabId: 'agent' | 'legacy') => void;
  onToggleSidebar: () => void;
}

export default function Sidebar({ activeTab, isSidebarOpen, onTabChange, onToggleSidebar }: SidebarProps) {
  return (
    <aside className={`${isSidebarOpen ? 'w-48' : 'w-16'} bg-white border-r border-slate-200 flex flex-col shadow-sm z-20 transition-all duration-300 relative`}>
      <div className={`p-3 border-b border-slate-100 flex items-center ${isSidebarOpen ? 'justify-start gap-2' : 'justify-center'}`}>
        <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-xl shrink-0">
          S
        </div>
        {isSidebarOpen && (
          <span className="text-lg font-bold text-indigo-700 truncate">Spelix</span>
        )}
      </div>

      <nav className="flex-1 p-2 space-y-2">
        {isSidebarOpen && (
          <div className="text-xs font-semibold text-slate-400 mb-4 px-3 uppercase tracking-wider">
            Menu
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'} py-2.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title={!isSidebarOpen ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
              {isSidebarOpen && item.label}
            </button>
          );
        })}

        <button
          onClick={onToggleSidebar}
          className={`w-full flex items-center ${isSidebarOpen ? 'justify-end px-3' : 'justify-center'} py-2.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-200`}
          aria-label="Toggle Sidebar"
        >
          {isSidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </nav>
    </aside>
  );
}
