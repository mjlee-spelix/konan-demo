'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { DemoItem } from '@/types';

interface AgentCardGridProps {
  items: DemoItem[];
  onSelectItem: (id: string) => void;
}

export default function AgentCardGrid({ items, onSelectItem }: AgentCardGridProps) {
  return (
    <div className="absolute inset-0 bg-slate-50 overflow-hidden">
      <div className="w-full h-full py-[2%] px-[2%] flex flex-col animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[clamp(2rem,3vw,2rem)] h-full grid-rows-2">
            {items.map((item) => {
              // const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectItem(item.id)}
                  className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-indigo-300 transition-all duration-300 flex flex-col min-h-0"
                >
                  {/* Preview image */}
                  <div className="relative w-full flex-1 min-h-0 p-3 pb-0">
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100">
                      {item.previewImage ? (
                        <Image
                          src={item.previewImage}
                          alt={`${item.title} 미리보기`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                          <span className="text-4xl text-slate-300">Preview</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Text content */}
                  <div className="p-4 shrink-0">
                    <h3 className="text-base font-bold text-slate-800 mb-0.5">{item.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{item.desc}</p>
                    <div className="mt-1.5 w-full flex justify-end items-center text-sm font-semibold text-indigo-600">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity">보러가기</span>
                      <ArrowRight size={16} className="ml-1 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}

