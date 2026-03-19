'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import type { ResultState } from './types';

export function ResultBox({ type, message }: ResultState) {
  const styles = {
    success: 'bg-green-50 border-green-500 text-green-900',
    error: 'bg-red-50 border-red-500 text-red-900',
    info: 'bg-blue-50 border-blue-500 text-blue-900',
  };
  return (
    <div className={`px-6 py-5 rounded-lg text-sm lg:text-base leading-relaxed ${styles[type]}`}>
      <div dangerouslySetInnerHTML={{ __html: message }} />
    </div>
  );
}

export function FormField({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs lg:text-sm font-medium text-slate-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2 text-sm lg:text-base border border-slate-300 rounded-md bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 transition-all"
      />
    </div>
  );
}

export function CollapsiblePanel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <div className="bg-white space-y-5">
      <div className="flex items-center gap-2 px-1 text-base lg:text-lg font-semibold text-slate-800">
        <span>{icon}</span>
        {title}
      </div>
      <div>{children}</div>
    </div>
  );
}

export function InfoBox({ variant = 'default', children }: { variant?: 'default' | 'primary' | 'warning'; children: React.ReactNode }) {
  const styles = {
    default: 'bg-slate-50 border border-slate-200 text-slate-600',
    primary: 'bg-blue-50 border-l-4 border-blue-400 text-blue-800',
    warning: 'bg-amber-50 border-l-4 border-amber-400 text-amber-800',
  };
  return (
    <div className={`px-4 py-3 rounded-md text-xs lg:text-sm leading-relaxed ${styles[variant]}`}>
      {children}
    </div>
  );
}

export function ActionButton({
  onClick,
  loading,
  variant = 'primary',
  tooltip,
  children,
}: {
  onClick: () => void;
  loading: boolean;
  variant?: 'primary' | 'tertiary';
  tooltip?: React.ReactNode;
  children: React.ReactNode;
}) {
  const styles = {
    primary: 'bg-blue-600 hover:bg-blue-700',
    tertiary: 'bg-amber-600 hover:bg-amber-700',
  };

  const btn = (
    <button
      onClick={onClick}
      disabled={loading}
      className={`w-full px-4 py-2.5 text-sm lg:text-base xl:text-lg font-semibold text-white rounded-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 ${styles[variant]}`}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
      {tooltip && (
        <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full bg-white/20 hover:bg-white/30 transition-colors">ⓘ</span>
      )}
    </button>
  );

  if (tooltip) {
    return (
      <div className="tooltip-container w-full">
        {btn}
        <div className="tooltip-content tooltip-bottom">{tooltip}</div>
      </div>
    );
  }

  return btn;
}
