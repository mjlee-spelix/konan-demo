'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LEGACY_LIST } from '@/data/legacy';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import WorkflowModal from '@/components/WorkflowModal';

const SIDEBAR_KEY = 'spelix-sidebar-open';

// Map URL segment to legacy data ID
function mapSegmentToId(segment: string): string {
  const mapping: Record<string, string> = {
    'approval': 'legacy-gw',
    'erp-sap': 'legacy-erp-crm',
  };
  return mapping[segment] || segment;
}

export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    if (saved !== null) setIsSidebarOpen(saved === 'true');
  }, []);
  const [isWorkflowOpen, setIsWorkflowOpen] = useState(false);

  const segment = pathname.split('/')[2]; // approval, erp-sap
  const legacyId = mapSegmentToId(segment);
  const item = LEGACY_LIST.find(a => a.id === legacyId);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <Sidebar
        activeTab="legacy"
        isSidebarOpen={isSidebarOpen}
        onTabChange={(tab) => router.push(tab === 'legacy' ? '/?tab=legacy' : '/')}
        onToggleSidebar={() => {
          const next = !isSidebarOpen;
          setIsSidebarOpen(next);
          localStorage.setItem(SIDEBAR_KEY, String(next));
        }}
      />
      <main className="flex-1 overflow-hidden flex flex-col bg-slate-50 relative">
        <Header
          activeTab="legacy"
          selectedItem={item}
          onBack={() => router.push('/?tab=legacy')}
          onOpenWorkflow={() => setIsWorkflowOpen(true)}
        />
        <div className="w-full flex-1 relative overflow-hidden p-4">
          <div className="w-full h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {children}
          </div>
        </div>
      </main>
      {item && (
        <WorkflowModal item={item} isOpen={isWorkflowOpen} onClose={() => setIsWorkflowOpen(false)} />
      )}
    </div>
  );
}
