'use client';

import { useEffect, useRef } from 'react';
import type { LogEntry, StepStatus, ProgressState } from './types';

interface ApiLogPanelProps {
  logEntries: LogEntry[];
  steps: StepStatus;
  progress: ProgressState;
  timerDisplay: string;
  timerActive: boolean;
  onClose: () => void;
}

const STEP_LABELS: { key: keyof StepStatus; label: string }[] = [
  { key: 'prepare', label: '요청 준비' },
  { key: 'connect', label: '서버 연결' },
  { key: 'wait', label: '응답 대기 (AI 처리)' },
  { key: 'receive', label: '응답 수신' },
  { key: 'parse', label: '파싱 완료' },
];

const LOG_CLS: Record<string, string> = {
  ok: 'text-[#4ec990]',
  err: 'text-[#e8655a]',
  warn: 'text-[#e0a754]',
  info: 'text-[#5cb9f2]',
};

function dotCls(state: string) {
  if (state === 'done') return 'bg-[#4ec990]';
  if (state === 'active')
    return 'bg-[#5cb9f2] shadow-[0_0_6px_rgba(92,185,242,0.5)] animate-compliance-pulse-dot';
  if (state === 'fail') return 'bg-[#e8655a]';
  return 'bg-[#2a3a55]';
}

function stepColor(state: string) {
  if (state === 'done') return 'text-[#4ec990]';
  if (state === 'active') return 'text-[#5cb9f2]';
  if (state === 'fail') return 'text-[#e8655a]';
  return 'text-[#556a82]';
}

export default function ApiLogPanel({
  logEntries,
  steps,
  progress,
  timerDisplay,
  timerActive,
  onClose,
}: ApiLogPanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logEntries]);

  const isIndeterminate = progress.mode === 'indeterminate';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[80vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[14px] border border-[#1f2a3a] bg-[#101826] shadow-[0_16px_48px_rgba(0,0,0,0.5)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#1f2a3a] px-4 py-3">
          <div className="text-[13px] font-bold text-[#e6eef7]">API Call Log</div>
          <div className="flex items-center gap-2">
            <div
              className={`min-w-[60px] text-right font-mono text-[13px] ${
                timerActive ? 'text-[#5cb9f2]' : 'text-[#9bb0ca]'
              }`}
            >
              {timerDisplay}
            </div>
            <button
              onClick={onClose}
              className="flex h-6 w-6 items-center justify-center rounded text-[#556a82] transition-colors hover:bg-[#1a2535] hover:text-[#e8655a]"
              title="닫기"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="shrink-0 px-3.5 pb-2.5 pt-2.5">
          <div className="h-[3px] overflow-hidden rounded-sm bg-[#1a2535]">
            <div
              className={`h-full rounded-sm bg-gradient-to-r from-[#3d5a86] to-[#5cb9f2] transition-[width] duration-300 ease-out ${
                isIndeterminate ? 'animate-compliance-indeterminate' : ''
              }`}
              style={isIndeterminate ? undefined : { width: progress.pct + '%' }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="shrink-0 border-t border-[#1a2535] px-3.5 py-1.5 pb-2.5">
          {STEP_LABELS.map(({ key, label }) => (
            <div
              key={key}
              className={`flex items-center gap-2 py-[3px] text-[11.5px] ${stepColor(steps[key])}`}
            >
              <span
                className={`h-[7px] w-[7px] shrink-0 rounded-full ${dotCls(steps[key])}`}
              />
              {label}
            </div>
          ))}
        </div>

        {/* Log body */}
        <div
          ref={bodyRef}
          className="flex-1 overflow-y-auto px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#b9c8dd]"
        >
          {logEntries.length === 0 && (
            <p className="italic text-[#556a82]">
              전송 시 API 호출 과정이 여기에 표시됩니다.
            </p>
          )}
          {logEntries.map((entry, i) => (
            <div key={i} className="mb-0.5 flex gap-2">
              <span className="min-w-[64px] shrink-0 text-[#556a82]">{entry.ts}</span>
              <span className="w-4 shrink-0 text-center">{entry.icon}</span>
              <span className={`break-all ${LOG_CLS[entry.cls] || 'text-[#b9c8dd]'}`}>
                {entry.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
