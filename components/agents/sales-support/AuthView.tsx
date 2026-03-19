'use client';

import React, { useState } from 'react';
import { User, UserRole } from '@/types/sales-support';

interface AuthViewProps {
  onLogin: (user: User) => Promise<void>;
  onRegister: (name: string, role: UserRole) => Promise<User>;
  allUsers: User[];
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, onRegister, allUsers }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.SALES);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("성함을 입력해주세요.");
      return;
    }

    const foundUser = allUsers.find(u => u?.name?.trim() === name.trim());
    if (foundUser) {
      try {
        setIsSubmitting(true);
        await onLogin(foundUser);
      } catch (err: any) {
        setError(err?.message || '로그인 처리 중 오류가 발생했습니다.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setError("등록되지 않은 사용자입니다. '신규 등록' 탭에서 먼저 계정을 생성해주세요.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("사용하실 성함을 입력해주세요.");
      return;
    }

    const isExisting = allUsers.some(u => u?.name?.trim() === name.trim());
    if (isExisting) {
      setError("이미 동일한 이름의 사용자가 등록되어 있습니다.");
      return;
    }

    // 회원가입 수행
    try {
      setIsSubmitting(true);
      await onRegister(name.trim(), selectedRole);
    } catch (err: any) {
      setError(err?.message || '등록 중 오류가 발생했습니다.');
      setIsSubmitting(false);
      return;
    } finally {
      setIsSubmitting(false);
    }

    // 성공 피드백 제공
    setSuccess("성공적으로 등록되었습니다! 잠시 후 로그인 화면으로 이동합니다.");

    // 1.5초 후 로그인 모드로 전환하여 사용자가 직접 로그인 버튼을 누르게 함
    setTimeout(() => {
      setMode('login');
      setSuccess("등록이 완료되었습니다. 이제 로그인을 진행해주세요.");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#4f46e5,transparent_50%)] opacity-20"></div>

      <div className="max-w-md w-full relative z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="pt-12 pb-8 px-12 text-center bg-slate-50 border-b border-slate-100">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter">Sales Prospect AI</h1>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Sales Intelligence Platform</p>
          </div>

          {/* Mode Switcher */}
          <div className="px-12 pt-8">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl">
              <button
                onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${mode === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                로그인
              </button>
              <button
                onClick={() => { setMode('register'); setError(null); setSuccess(null); }}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${mode === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                신규 등록
              </button>
            </div>
          </div>

          <div className="p-12 pt-8">
            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">성함</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setError(null); setSuccess(null); }}
                    placeholder="등록된 성함을 입력하세요"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                {success && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl animate-in fade-in duration-300">
                    <p className="text-xs text-emerald-700 font-bold leading-relaxed flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                      {success}
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-in slide-in-from-top-2 duration-300">
                    <p className="text-xs text-rose-600 font-bold leading-relaxed">{error}</p>
                    {error.includes("등록되지 않은") && (
                      <button
                        type="button"
                        onClick={() => { setMode('register'); setError(null); }}
                        className="mt-2 text-[10px] font-black text-indigo-600 uppercase hover:underline"
                      >
                        사용자 등록하러 가기 &rarr;
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? '처리 중...' : '로그인 실행'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">사용할 성함</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setError(null); setSuccess(null); }}
                    placeholder="홍길동"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1 tracking-widest">사용자 권한 선택</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRole(UserRole.SALES)}
                      className={`py-3 px-4 rounded-xl text-[11px] font-black uppercase transition-all border ${selectedRole === UserRole.SALES ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-400'}`}
                    >
                      영업 계정
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole(UserRole.ADMIN)}
                      className={`py-3 px-4 rounded-xl text-[11px] font-black uppercase transition-all border ${selectedRole === UserRole.ADMIN ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-400'}`}
                    >
                      관리자 계정
                    </button>
                  </div>
                </div>

                {success && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl animate-in fade-in duration-300">
                    <p className="text-xs text-emerald-700 font-bold">{success}</p>
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-in slide-in-from-top-2 duration-300">
                    <p className="text-xs text-rose-600 font-bold">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!!success || isSubmitting}
                  className={`w-full py-4 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100 ${success || isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? '처리 중...' : '시스템 등록 완료'}
                </button>

                <p className="text-center text-[10px] text-slate-400 font-bold uppercase">
                  등록 후 로그인 화면에서 로그인을 진행하세요.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
