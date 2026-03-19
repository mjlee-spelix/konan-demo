'use client';

import React from 'react';
import { Search, Bell } from 'lucide-react';

export default function MockDashboard() {
  return (
    <div className="w-full h-full bg-white p-8 flex flex-col space-y-6 overflow-y-auto custom-scrollbar">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 shrink-0">
        <h2 className="text-xl font-bold text-slate-800">대시보드 개요</h2>
        <div className="flex items-center gap-3">
          <button className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors"><Search size={18} /></button>
          <button className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors"><Bell size={18} /></button>
          <div className="w-8 h-8 bg-indigo-600 rounded-full text-white flex items-center justify-center font-bold text-sm shadow-sm">A</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        {[
          { label: '데이터 처리량', value: '24,592', inc: '+12%', negative: false },
          { label: '활성 세션', value: '8,241', inc: '+5%', negative: false },
          { label: '에러율', value: '0.6%', inc: '-1.2%', negative: false }
        ].map((stat, i) => (
          <div key={i} className="p-5 border border-slate-100 rounded-xl bg-slate-50 hover:border-indigo-100 transition-colors">
            <p className="text-sm font-medium text-slate-500 mb-2">{stat.label}</p>
            <div className="flex items-end gap-3">
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              <span className={`text-xs font-semibold mb-1 ${stat.negative ? 'text-rose-500' : 'text-emerald-500'}`}>
                {stat.inc}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 min-h-[300px] bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 relative overflow-hidden">
        <div className="absolute bottom-0 w-full h-40 bg-gradient-to-t from-indigo-100 to-transparent opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-full h-full flex items-end px-4 py-2 gap-2">
           {[40, 70, 45, 90, 65, 85, 110, 60, 80, 50, 95, 100, 75, 80, 115].map((h, i) => (
             <div key={i} className="flex-1 bg-indigo-500 rounded-t-sm opacity-80 hover:opacity-100 transition-opacity cursor-pointer" style={{ height: `${h}%` }}></div>
           ))}
        </div>
        <div className="relative z-10 bg-white/90 px-5 py-3 rounded-lg shadow-sm backdrop-blur-md border border-slate-200 font-medium text-slate-700">실시간 데이터 차트 렌더링 영역</div>
      </div>
    </div>
  );
}
