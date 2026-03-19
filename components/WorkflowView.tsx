'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Network, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DemoItem, Position } from '@/types';

interface WorkflowViewProps {
  data: DemoItem;
  isAgent?: boolean;
}

export default function WorkflowView({ data, isAgent = false }: WorkflowViewProps) {
  const images = data.workflow?.imageUrls?.length
    ? data.workflow.imageUrls
    : [data.workflow?.imageUrl];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<Position>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentIndex(0);
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setIsDragging(false);
  }, [data?.id]);

  // 슬라이드 변경 시 줌/팬 초기화
  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [currentIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((prev) => {
        const newScale = Math.min(Math.max(1, prev + delta), 4);
        if (newScale === 1) setPosition({ x: 0, y: 0 });
        return newScale;
      });
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  if (!data || !data.workflow) return null;

  const wf = data.workflow;
  const hasMultiple = images.length > 1;

  const goTo = (index: number) => {
    setCurrentIndex(index);
  };

  const goPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (scale <= 1) return;

    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || scale <= 1) return;
    if (!containerRef.current) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();

    const maxOffsetX = (rect.width * scale - rect.width) / 2;
    const maxOffsetY = (rect.height * scale - rect.height) / 2;

    let newX = e.clientX - dragStart.x;
    let newY = e.clientY - dragStart.y;

    newX = Math.max(-maxOffsetX, Math.min(maxOffsetX, newX));
    newY = Math.max(-maxOffsetY, Math.min(maxOffsetY, newY));

    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const themeBgLight = isAgent ? 'bg-indigo-50' : 'bg-slate-100';
  const themeTextLight = isAgent ? 'text-indigo-600' : 'text-slate-600';
  const themeHoverBg = isAgent ? 'hover:bg-indigo-50' : 'hover:bg-slate-100';
  const themeHoverText = isAgent ? 'hover:text-indigo-600' : 'hover:text-slate-700';

  return (
    <div className="w-full h-full flex flex-col animate-fade-in">
      {/* Image area */}
      <div className="flex-1 min-h-0 rounded-2xl overflow-hidden relative bg-slate-100">
        <div
          ref={containerRef}
          className="relative w-full h-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: scale <= 1 ? 'zoom-in' : (isDragging ? 'grabbing' : 'grab') }}
        >
          <Image
            src={images[currentIndex] as string}
            alt={`${wf.tool} Workflow Screen ${currentIndex + 1}`}
            fill
            sizes="100vw"
            unoptimized
            className="object-cover origin-center"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transition: isDragging ? 'none' : 'transform 0.1s ease-out'
            }}
            draggable={false}
          />
        </div>

        {scale > 1 && (
          <div className="absolute top-4 right-4 bg-slate-900/60 text-white text-xs px-2 py-1 rounded-md pointer-events-none backdrop-blur-sm animate-fade-in">
            {Math.round(scale * 100)}%
          </div>
        )}

        {/* Carousel arrows */}
        {hasMultiple && scale <= 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 transition-colors shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 transition-colors shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Dots indicator */}
        {hasMultiple && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-slate-900/50 backdrop-blur-sm px-3 py-1.5 rounded-full">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex ? 'bg-white w-5' : 'bg-white/50 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div className="mt-3 shrink-0">
        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${themeBgLight} flex items-center justify-center ${themeTextLight}`}>
              <Network size={20} />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-800">
                {wf.tool} Workflow
                {hasMultiple && <span className="font-normal text-slate-400 ml-2">{currentIndex + 1} / {images.length}</span>}
              </span>
              <p className="text-xs text-slate-500 leading-relaxed">{wf.desc}</p>
            </div>
          </div>
          <a
            href={wf.linkUrls?.[currentIndex] || wf.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 ${themeHoverBg} ${themeHoverText} transition-colors`}
          >
            <span className="text-xs hidden sm:inline">실제 화면으로 이동</span>
            <ExternalLink size={18} />
          </a>
        </div>
      </div>
    </div>
  );
}
