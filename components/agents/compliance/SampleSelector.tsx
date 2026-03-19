'use client';

import { useState } from 'react';
import { SAMPLES } from './constants';

interface SampleSelectorProps {
  onSelect: (question: string) => void;
}

export default function SampleSelector({ onSelect }: SampleSelectorProps) {
  const [selectedIdx, setSelectedIdx] = useState('');
  const selected = selectedIdx !== '' ? SAMPLES[Number(selectedIdx)] : null;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedIdx(val);
    if (val !== '') onSelect(SAMPLES[Number(val)].question);
  };

  return (
    <div className="mt-1">
      <label className="mb-1.5 block text-xs text-[#b9c8dd]">샘플 질문 선택</label>
      <select
        value={selectedIdx}
        onChange={handleChange}
        className="w-full cursor-pointer appearance-none rounded-xl border border-[#263447] bg-[#0c121b] bg-no-repeat px-3 py-2.5 pr-10 text-[13px] text-[#e6eef7] outline-none focus:border-[#3d5a86] focus:shadow-[0_0_0_3px_rgba(61,90,134,0.25)]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%239bb0ca' viewBox='0 0 16 16'%3E%3Cpath d='M1.5 5.5l6.5 6 6.5-6'/%3E%3C/svg%3E")`,
          backgroundPosition: 'right 12px center',
        }}
      >
        <option value="">-- 샘플 질문을 선택하세요 --</option>
        {SAMPLES.map((s, i) => (
          <option key={i} value={i}>
            {s.title}
          </option>
        ))}
      </select>

      {selected && (
        <div className="mt-2.5 rounded-[10px] border border-[#1f2a3a] bg-[#0a1018] px-3.5 py-3">
          <div className="mb-1.5 flex gap-2 text-[12.5px] leading-relaxed">
            <span className="min-w-[52px] shrink-0 font-bold text-[#7eaadb]">목적</span>
            <span className="text-[#c8d8ea]">{selected.purpose}</span>
          </div>
          <div className="flex gap-2 text-[12.5px] leading-relaxed">
            <span className="min-w-[52px] shrink-0 font-bold text-[#7eaadb]">기대</span>
            <span className="text-[#c8d8ea]">{selected.expect}</span>
          </div>
        </div>
      )}
    </div>
  );
}
