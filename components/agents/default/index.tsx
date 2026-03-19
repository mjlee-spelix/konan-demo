'use client';

import React from 'react';
import { Cpu, User, ArrowRight } from 'lucide-react';

export default function MockChat() {
  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative">
      <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mt-1 shadow-sm shrink-0"><Cpu size={16} /></div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none max-w-[85%] shadow-sm">
              <p className="text-sm text-slate-700 leading-relaxed">안녕하세요! 업무를 도와드릴까요? 자연어 검색 및 문서 요약, 데이터 분석이 가능합니다.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 flex-row-reverse">
            <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 mt-1 shadow-sm shrink-0"><User size={16} /></div>
            <div className="bg-indigo-600 p-4 rounded-2xl rounded-tr-none max-w-[85%] shadow-md">
              <p className="text-sm text-white leading-relaxed">최근 프로젝트와 관련된 데이터를 분석해서 요약해줘.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mt-1 shadow-sm shrink-0"><Cpu size={16} /></div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none max-w-[85%] shadow-sm">
              <div className="flex gap-1.5 mb-2 px-1">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
              <p className="text-xs font-medium text-slate-400">사내 데이터베이스를 쿼리하고 문맥을 구성하고 있습니다...</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 border-t border-slate-200 bg-white flex justify-center shrink-0">
        <div className="w-full max-w-4xl flex items-center gap-2 bg-slate-50 p-1.5 pl-5 rounded-full border border-slate-300 shadow-sm focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
          <input
            type="text"
            placeholder="메시지 또는 명령어를 입력하세요..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 py-2.5"
            readOnly
          />
          <button className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white shrink-0 hover:bg-indigo-700 transition-colors shadow-sm">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
