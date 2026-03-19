'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AGENT_LIST } from '@/data/agents';
import { LEGACY_LIST } from '@/data/legacy';
import Sidebar from './Sidebar';
import Header from './Header';
import AgentCardGrid from './AgentCardGrid';
import AgentDetailView from './AgentDetailView';
import LegacyTabView from './LegacyTabView';
import WorkflowModal from './WorkflowModal';

const SIDEBAR_KEY = 'spelix-sidebar-open';

interface ShowcasePageProps {
  initialTab?: 'agent' | 'legacy';
}

export default function ShowcasePage({ initialTab = 'legacy' }: ShowcasePageProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'agent' | 'legacy'>(initialTab);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    if (saved !== null) setIsSidebarOpen(saved === 'true');
  }, []);
  const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);

  const currentList = activeTab === 'agent' ? AGENT_LIST : LEGACY_LIST;
  const selectedItemData = currentList.find(item => item.id === selectedId);

  const isDetailMode = activeTab === 'agent' && !!selectedId && !!selectedItemData;

  const handleTabChange = (tabId: 'agent' | 'legacy') => {
    setActiveTab(tabId);
    setIsWorkflowModalOpen(false);
    setSelectedId(null);
    router.replace(tabId === 'agent' ? '/' : '/?tab=legacy');
  };

  const handleBack = () => {
    setSelectedId(null);
    setIsWorkflowModalOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        isSidebarOpen={isSidebarOpen}
        onTabChange={handleTabChange}
        onToggleSidebar={() => {
          const next = !isSidebarOpen;
          setIsSidebarOpen(next);
          localStorage.setItem(SIDEBAR_KEY, String(next));
        }}
      />

      <main className="flex-1 overflow-hidden flex flex-col bg-slate-50 relative">
        <Header
          activeTab={activeTab}
          selectedItem={isDetailMode ? selectedItemData : undefined}
          onBack={handleBack}
          onOpenWorkflow={() => setIsWorkflowModalOpen(true)}
        />

        <div className="w-full flex-1 relative overflow-hidden">
          {activeTab === 'agent' && !selectedId && (
            <AgentCardGrid items={currentList} onSelectItem={(id) => {
              const item = AGENT_LIST.find(i => i.id === id);
              if (item?.previewUrl) {
                router.push(item.previewUrl);
              } else {
                setSelectedId(id);
              }
            }} />
          )}

          {isDetailMode && (
            <AgentDetailView item={selectedItemData} />
          )}

          {activeTab === 'legacy' && !selectedId && (
            <AgentCardGrid items={LEGACY_LIST} onSelectItem={(id) => {
              const item = LEGACY_LIST.find(i => i.id === id);
              if (item?.previewUrl) {
                router.push(item.previewUrl);
              } else {
                setSelectedId(id);
              }
            }} />
          )}

          {activeTab === 'legacy' && selectedId && (
            <LegacyTabView
              selectedId={selectedId}
              onSelectId={setSelectedId}
            />
          )}
        </div>
      </main>

      {/* Workflow Modal */}
      {isDetailMode && (
        <WorkflowModal
          item={selectedItemData}
          isOpen={isWorkflowModalOpen}
          onClose={() => setIsWorkflowModalOpen(false)}
        />
      )}

    </div>
  );
}
