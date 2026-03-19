'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage, HttpMeta } from './types';

interface ChatPanelProps {
  messages: ChatMessage[];
  status: string;
  httpMeta: HttpMeta;
  sending: boolean;
}

export default function ChatPanel({ messages, status, httpMeta, sending }: ChatPanelProps) {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, sending]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[14px] border border-[#1f2a3a] bg-[#0d1420] shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#1f2a3a] bg-[#101826] px-4 py-2.5">
        <span className="text-sm font-bold text-[#e6eef7]">대화</span>
        <div className="flex items-center gap-2 text-[11px] text-[#7a9bbd]">
          <span>{status}</span>
          <span className="rounded border border-[#1f2a3a] bg-[#0a1018] px-1.5 py-0.5">
            {httpMeta.status}
          </span>
          <span className="rounded border border-[#1f2a3a] bg-[#0a1018] px-1.5 py-0.5">
            {httpMeta.latency}
          </span>
        </div>
      </div>

      {/* Chat log */}
      <div ref={logRef} className="flex-1 overflow-auto px-5 py-4">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-xs italic text-[#556a82]">
              왼쪽에서 질문을 입력하고 전송하세요
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`my-3 rounded-lg px-4 py-3 text-base leading-relaxed ${
              msg.type === 'user'
                ? 'border-l-[3px] border-[#5cb9f2] bg-[#152240] text-[#d4e4f7]'
                : 'border-l-[3px] border-[#4ec990] bg-[#111c2e] text-[#e0e8f0]'
            }`}
          >
            <div
              className={`mb-1.5 text-[11px] font-bold uppercase ${
                msg.type === 'user' ? 'text-[#5cb9f2]' : 'text-[#4ec990]'
              }`}
            >
              {msg.who}
            </div>
            <div className="whitespace-pre-wrap">{msg.text}</div>
          </div>
        ))}
        {sending && (
          <div className="my-3 flex items-center gap-2 rounded-lg border-l-[3px] border-[#4ec990] bg-[#111c2e] px-4 py-3">
            <div className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#4ec990]" />
              <span
                className="h-2 w-2 animate-bounce rounded-full bg-[#4ec990]"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="h-2 w-2 animate-bounce rounded-full bg-[#4ec990]"
                style={{ animationDelay: '300ms' }}
              />
            </div>
            <span className="text-sm text-[#7a9bbd]">AI 응답 대기 중...</span>
          </div>
        )}
      </div>
    </div>
  );
}
