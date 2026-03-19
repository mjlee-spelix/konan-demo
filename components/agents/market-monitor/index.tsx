'use client';

import { useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import type { ConfigData } from './types';
import ConfigModal from './ConfigModal';
import ResearchPanel from './ResearchPanel';
import ReportPanel from './ReportPanel';

export type { ConfigData } from './types';

export interface MarketMonitorDemoHandle {
  openConfig: () => void;
}

interface MarketMonitorDemoProps {
  onConfigChange?: (configured: boolean) => void;
}

const MarketMonitorDemo = forwardRef<MarketMonitorDemoHandle, MarketMonitorDemoProps>(
  function MarketMonitorDemo({ onConfigChange }, ref) {
    const [config, setConfig] = useState<ConfigData | null>(null);
    const [isConfigOpen, setIsConfigOpen] = useState(false);

    useImperativeHandle(ref, () => ({
      openConfig: () => setIsConfigOpen(true),
    }));

    const handleConfigUpdate = useCallback((newConfig: ConfigData) => {
      setConfig(newConfig);
      onConfigChange?.(true);
    }, [onConfigChange]);

    return (
      <div className="w-full h-full flex flex-col bg-white overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 flex flex-col">
          {/* Config banner */}
          <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3 mb-6 shrink-0">
            <span className="text-xs lg:text-sm text-slate-500">
              {config ? `✅ 설정 완료` : 'Configuration 설정 후 Agent를 실행해주세요.'}
            </span>
            <button
              onClick={() => setIsConfigOpen(true)}
              className="shrink-0 ml-3 px-3 py-1.5 text-xs lg:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
            >
              Configuration
            </button>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-0 flex-1">
            <div className="pr-5">
              <ResearchPanel config={config} />
            </div>
            <div className="border-t border-slate-200 lg:hidden" />
            <div className="pl-5">
              <ReportPanel config={config} />
            </div>
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-slate-200" />
          </div>
        </div>

        <ConfigModal isOpen={isConfigOpen} onClose={() => setIsConfigOpen(false)} onConfigUpdate={handleConfigUpdate} />
      </div>
    );
  }
);

export default MarketMonitorDemo;
