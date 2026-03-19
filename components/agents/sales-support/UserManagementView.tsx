'use client';

import React, { useState } from 'react';
import { SystemConfig, User, UserRole, UserPermissions } from '@/types/sales-support';

interface UserManagementViewProps {
  config: SystemConfig;
  onUpdateConfig: (newConfig: SystemConfig) => void;
  users: User[];
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

const UserManagementView: React.FC<UserManagementViewProps> = ({ config, onUpdateConfig, users, onUpdateUser, onDeleteUser }) => {
  const [localConfig, setLocalConfig] = useState<SystemConfig>(config);
  const [activeTab, setActiveTab] = useState<'system' | 'users'>('users');
  const [editingPermissionsUser, setEditingPermissionsUser] = useState<User | null>(null);

  const adminCount = users.filter(u => u.role === UserRole.ADMIN).length;
  const salesCount = users.filter(u => u.role === UserRole.SALES).length;

  const toggleRole = (user: User) => {
    const newRole = user.role === UserRole.ADMIN ? UserRole.SALES : UserRole.ADMIN;
    onUpdateUser({ ...user, role: newRole });
  };

  const handleTogglePermission = (field: keyof UserPermissions) => {
    if (!editingPermissionsUser) return;
    const updatedUser = {
      ...editingPermissionsUser,
      permissions: {
        ...editingPermissionsUser.permissions,
        [field]: !editingPermissionsUser.permissions[field]
      }
    };
    setEditingPermissionsUser(updatedUser);
    onUpdateUser(updatedUser);
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '기록 없음';
    return new Date(isoString).toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 권한 설정 모달 */}
      {editingPermissionsUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-900 text-white">
              <div>
                <h3 className="text-xl font-black tracking-tight">{editingPermissionsUser.name} 권한 제어</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Granular Access Control</p>
              </div>
              <button onClick={() => setEditingPermissionsUser(null)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={2.5}/></svg>
              </button>
            </div>

            <div className="p-10 space-y-6">
              {[
                { id: 'canSearch', label: '실시간 기업 발굴', desc: 'Gemini AI 기반 글로벌 고객사 검색 권한' },
                { id: 'canSave', label: 'DB 저장 및 구축', desc: '발굴된 리스트를 개인 DB로 저장할 수 있는 권한' },
                { id: 'canEmail', label: 'AI 영업 이메일 엔진', desc: '맞춤형 비즈니스 제안서 자동 생성 도구 사용 권한' },
                { id: 'canManageHistory', label: '이력 관리 및 삭제', desc: '저장된 캠페인 데이터를 영구 삭제할 수 있는 권한' }
              ].map((perm) => (
                <div key={perm.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 bg-slate-50/30 hover:bg-slate-50 transition-all">
                  <div className="flex-1 mr-4">
                    <p className="text-sm font-black text-slate-900">{perm.label}</p>
                    <p className="text-[10px] text-slate-400 font-medium leading-tight">{perm.desc}</p>
                  </div>
                  <button
                    onClick={() => handleTogglePermission(perm.id as keyof UserPermissions)}
                    className={`w-12 h-6 rounded-full transition-all relative ${
                      editingPermissionsUser.permissions[perm.id as keyof UserPermissions] ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                      editingPermissionsUser.permissions[perm.id as keyof UserPermissions] ? 'left-7' : 'left-1'
                    }`}></div>
                  </button>
                </div>
              ))}
            </div>

            <div className="px-10 py-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button onClick={() => setEditingPermissionsUser(null)} className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase rounded-2xl hover:bg-slate-800 transition-all">
                설정 완료
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">계정 관리 센터</h2>
          <p className="text-slate-500 font-medium mt-1">시스템 파라미터 및 {users.length}명의 사용자 기능 권한을 세부 제어합니다.</p>
        </div>

        <div className="flex bg-slate-200 p-1 rounded-2xl">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-2 text-xs font-black rounded-xl transition-all ${activeTab === 'users' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
          >
            사용자 및 권한
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-6 py-2 text-xs font-black rounded-xl transition-all ${activeTab === 'system' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
          >
            기본 설정
          </button>
        </div>
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">총 사용자</span>
              <span className="text-3xl font-black text-slate-900">{users.length}명</span>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">관리자 그룹</span>
              <span className="text-3xl font-black text-indigo-600">{adminCount}명</span>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-1">영업 그룹</span>
              <span className="text-3xl font-black text-emerald-600">{salesCount}명</span>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">사용자 인적 사항</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">그룹 역할</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">기능 권한</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">관리 제어</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 border border-slate-200 text-sm shadow-inner">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{user.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">최근 접속: {formatDate(user.lastLogin)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                        user.role === UserRole.ADMIN
                          ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                       <div className="flex justify-center space-x-1">
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${user.permissions?.canSearch ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-300'}`} title="발굴">
                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth={3}/></svg>
                          </div>
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${user.permissions?.canSave ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-300'}`} title="저장">
                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" strokeWidth={3}/></svg>
                          </div>
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${user.permissions?.canEmail ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-300'}`} title="이메일">
                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth={3}/></svg>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setEditingPermissionsUser(user)}
                          className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                          title="권한 상세 설정"
                        >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeWidth={2}/></svg>
                        </button>
                        <button
                          onClick={() => toggleRole(user)}
                          className="px-4 py-2 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-xl hover:bg-indigo-600 hover:text-white transition-all active:scale-95 shadow-sm"
                        >
                          역할 전환
                        </button>
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          className="p-2 text-slate-300 hover:text-rose-600 transition-all"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">AI 에이전트 시스템 기본값</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">기본 타겟 산업군</label>
                <input
                  type="text"
                  value={localConfig.defaultSegment}
                  onChange={(e) => setLocalConfig({...localConfig, defaultSegment: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">기본 타겟 지역</label>
                <input
                  type="text"
                  value={localConfig.defaultLocation}
                  onChange={(e) => setLocalConfig({...localConfig, defaultLocation: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold"
                />
              </div>
              <button
                onClick={() => onUpdateConfig(localConfig)}
                className="w-full py-4 bg-indigo-600 text-white text-sm font-black uppercase rounded-2xl hover:bg-indigo-700 transition-all shadow-xl active:scale-95"
              >
                시스템 설정 저장
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementView;
