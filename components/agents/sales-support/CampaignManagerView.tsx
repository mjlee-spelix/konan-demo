'use client';

import React, { useState, useEffect } from 'react';
import { Prospect, ProspectStatus, SavedSession, ContactTracking, Memo, EmailHistory, UserPermissions } from '@/types/sales-support';
import { generateSalesEmail, /* reviewEmailDraft, */ sendSalesEmail } from '@/services/sales-support-api';

interface CampaignManagerViewProps {
  session: SavedSession;
  onSaveSession: (sessionId: string, prospects: Prospect[]) => void;
  onViewDetail: (prospect: Prospect) => void;
  userPermissions: UserPermissions;
  currentUserId: string;
}

const CampaignManagerView: React.FC<CampaignManagerViewProps> = ({ session, onSaveSession, onViewDetail, userPermissions, currentUserId }) => {
  const [localProspects, setLocalProspects] = useState<Prospect[]>(session.prospects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [memoModalId, setMemoModalId] = useState<string | null>(null);
  const [emailModalId, setEmailModalId] = useState<string | null>(null);
  const [newMemoText, setNewMemoText] = useState('');
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailDirection, setEmailDirection] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailDraft, setEmailDraft] = useState<{ subject: string, body: string }>({ subject: '', body: '' });
  const [editData, setEditData] = useState({ name: '', industry: '' });
  const [refineDirection, setRefineDirection] = useState('');
  const [isRefiningEmail, setIsRefiningEmail] = useState(false);
  // === Wait/Resume 승인 플로우 (n8n 워크플로우 준비 후 활성화) ===
  // const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  // const [isApproving, setIsApproving] = useState(false);
  // const [isRejecting, setIsRejecting] = useState(false);
  // const [rejectComment, setRejectComment] = useState('');
  // const [approvalStatus, setApprovalStatus] = useState<'pending' | 'approved' | 'rejected' | null>(null);
  const isInitialMount = React.useRef(true);

  useEffect(() => { setLocalProspects(session.prospects); isInitialMount.current = true; }, [session.id]);
  useEffect(() => {
    if (!emailModalId) return;
    const prospect = localProspects.find((p) => p.id === emailModalId);
    const value = prospect?.contactInfo?.phoneOrEmail || '';
    setRecipientEmail(value.includes('@') ? value : '');
  }, [emailModalId, localProspects]);

  // 자동 저장: localProspects 변경 시 자동으로 세션 저장
  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    const timer = setTimeout(() => { onSaveSession(session.id, localProspects); }, 500);
    return () => clearTimeout(timer);
  }, [localProspects]);

  const updateLocalProspect = (prospectId: string, updates: Partial<Prospect>) => {
    setLocalProspects(prev => prev.map(p => p.id === prospectId ? { ...p, ...updates } : p));
  };

  const removeLocalProspect = (prospectId: string) => {
    if (!window.confirm("이 회사를 캠페인에서 삭제하시겠습니까?")) return;
    setLocalProspects(prev => prev.filter(p => p.id !== prospectId));
  };

  const toggleContact = (prospect: Prospect, type: keyof ContactTracking) => {
    const current = prospect.contactTracking || { phone: false, email: false, sns: false };
    const updates: Partial<Prospect> = {
      contactTracking: { ...current, [type]: !current[type as keyof Omit<ContactTracking, 'lastContactDate'>], lastContactDate: new Date().toISOString() }
    };
    updateLocalProspect(prospect.id, updates);
  };

  const addMemo = (prospectId: string) => {
    if (!newMemoText.trim()) return;
    const prospect = localProspects.find(p => p.id === prospectId);
    if (!prospect) return;
    const newMemo: Memo = { id: `memo-${Date.now()}`, text: newMemoText, timestamp: new Date().toISOString() };
    updateLocalProspect(prospectId, { memos: [newMemo, ...(prospect.memos || [])] });
    setNewMemoText('');
  };

  const deleteMemo = (prospectId: string, memoId: string) => {
    const prospect = localProspects.find(p => p.id === prospectId);
    if (!prospect) return;
    updateLocalProspect(prospectId, { memos: (prospect.memos || []).filter(m => m.id !== memoId) });
  };

  const handleGenerateEmail = async (prospect: Prospect) => {
    if (!userPermissions.canEmail) { alert("AI 이메일 생성 권한이 없습니다."); return; }
    setIsGeneratingEmail(true);
    try { const draft = await generateSalesEmail(prospect, emailDirection); setEmailDraft(draft); }
    catch (error) { alert("이메일 초안 생성에 실패했습니다."); }
    finally { setIsGeneratingEmail(false); }
  };

  // === Wait/Resume 승인 플로우 핸들러 (n8n 워크플로우 준비 후 활성화) ===
  // const handleApproveEmail = async () => {
  //   if (!resumeUrl) return;
  //   setIsApproving(true);
  //   try {
  //     await reviewEmailDraft(resumeUrl, '예');
  //     setApprovalStatus('approved');
  //     setResumeUrl(null);
  //   } catch (error) { alert("승인 처리에 실패했습니다."); }
  //   finally { setIsApproving(false); }
  // };

  // const handleRejectEmail = async () => {
  //   if (!resumeUrl) return;
  //   if (!rejectComment.trim()) { alert("수정 요청 내용을 입력해주세요."); return; }
  //   setIsRejecting(true);
  //   try {
  //     const result = await reviewEmailDraft(resumeUrl, '아니오', rejectComment);
  //     if (result.subject && result.body) {
  //       setEmailDraft({ subject: result.subject, body: result.body });
  //     }
  //     setApprovalStatus(null);
  //     setResumeUrl(null);
  //     setRejectComment('');
  //   } catch (error) { alert("수정 요청에 실패했습니다."); }
  //   finally { setIsRejecting(false); }
  // };

  const handleRefineEmail = async (prospect: Prospect) => {
    if (!userPermissions.canEmail) { alert("AI 이메일 수정 권한이 없습니다."); return; }
    if (!refineDirection.trim()) { alert("수정 요청 내용을 입력해주세요."); return; }
    setIsRefiningEmail(true);
    try {
      const draft = await generateSalesEmail(prospect, refineDirection, emailDraft);
      setEmailDraft(draft);
      setRefineDirection('');
    } catch (error) { alert("이메일 수정에 실패했습니다."); }
    finally { setIsRefiningEmail(false); }
  };

  const saveEmailHistory = (prospectId: string) => {
    if (!emailDraft.subject || !emailDraft.body) return;
    const prospect = localProspects.find(p => p.id === prospectId);
    if (!prospect) return;
    const newEmail: EmailHistory = { id: `email-${Date.now()}`, subject: emailDraft.subject, body: emailDraft.body, timestamp: new Date().toISOString(), status: 'DRAFT', recipient: recipientEmail || undefined };
    updateLocalProspect(prospectId, { emails: [newEmail, ...(prospect.emails || [])] });
    setEmailDraft({ subject: '', body: '' });
    alert("이메일 초안이 저장되었습니다.");
  };

  const loadEmailToEditor = (email: EmailHistory) => {
    setEmailDraft({ subject: email.subject, body: email.body });
    if (email.recipient) setRecipientEmail(email.recipient);
  };

  const handleSendEmail = async (prospectId: string) => {
    if (!userPermissions.canEmail) { alert("이메일 전송 권한이 없습니다."); return; }
    if (!recipientEmail.trim()) { alert("수신 이메일 주소를 입력해주세요."); return; }
    if (!emailDraft.subject.trim() || !emailDraft.body.trim()) { alert("제목/본문을 입력해주세요."); return; }

    setIsSendingEmail(true);
    try {
      await sendSalesEmail({
        to: recipientEmail.trim(),
        subject: emailDraft.subject,
        body: emailDraft.body,
        userId: currentUserId,
        sessionId: session.id,
        prospectId,
      });

      const prospect = localProspects.find(p => p.id === prospectId);
      if (!prospect) return;
      const newEmail: EmailHistory = {
        id: `email-${Date.now()}`,
        subject: emailDraft.subject,
        body: emailDraft.body,
        timestamp: new Date().toISOString(),
        status: 'SENT',
        recipient: recipientEmail.trim(),
      };
      updateLocalProspect(prospectId, { emails: [newEmail, ...(prospect.emails || [])] });
      setEmailDraft({ subject: '', body: '' });
      alert("이메일이 전송되었습니다.");
    } catch (error: any) {
      alert(error?.message || "이메일 전송에 실패했습니다.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const deleteEmailHistory = (prospectId: string, emailId: string) => {
    if (!window.confirm("이 이메일 기록을 삭제하시겠습니까?")) return;
    const prospect = localProspects.find(p => p.id === prospectId);
    if (!prospect) return;
    updateLocalProspect(prospectId, { emails: (prospect.emails || []).filter(e => e.id !== emailId) });
  };

  const handleStatusChange = (prospectId: string, status: ProspectStatus) => { updateLocalProspect(prospectId, { status }); };
  const startEditing = (prospect: Prospect) => { setEditingId(prospect.id); setEditData({ name: prospect.companyName, industry: prospect.industry }); };
  const saveInlineEdit = (prospectId: string) => { updateLocalProspect(prospectId, { companyName: editData.name, industry: editData.industry }); setEditingId(null); };

  const getStatusLabel = (status: ProspectStatus) => {
    const labels: Record<ProspectStatus, string> = { [ProspectStatus.NEW]: '신규', [ProspectStatus.QUALIFIED]: '확정', [ProspectStatus.CONTACTED]: '진행중', [ProspectStatus.REJECTED]: '제외' };
    return labels[status];
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const memoProspect = localProspects.find(p => p.id === memoModalId);
  const emailProspect = localProspects.find(p => p.id === emailModalId);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 relative">
      {memoModalId && memoProspect && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">{memoProspect.companyName}</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">영업 메모 관리</p>
              </div>
              <button onClick={() => setMemoModalId(null)} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-white rounded-full transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-8">
              <div className="mb-8">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">새 메모 작성</label>
                <div className="relative">
                  <textarea value={newMemoText} onChange={(e) => setNewMemoText(e.target.value)} placeholder="담당자 통화 내용 기록..." className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all h-28 resize-none" />
                  <button onClick={() => addMemo(memoProspect.id)} className="absolute bottom-3 right-3 px-4 py-2 bg-indigo-600 text-white text-xs font-black rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">등록</button>
                </div>
              </div>
              <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">메모 이력</label>
                {(memoProspect.memos || []).length > 0 ? memoProspect.memos?.map((memo) => (
                  <div key={memo.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group relative">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-indigo-500">{formatDate(memo.timestamp)}</span>
                      <button onClick={() => deleteMemo(memoProspect.id, memo.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                    <p className="text-sm text-slate-700 font-medium whitespace-pre-wrap">{memo.text}</p>
                  </div>
                )) : (
                  <div className="py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-xs text-slate-400 font-bold">작성된 메모가 없습니다.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {emailModalId && emailProspect && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-indigo-600 text-white">
              <div>
                <h3 className="text-2xl font-black leading-tight">영업 이메일 엔진: {emailProspect.companyName}</h3>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] mt-1 opacity-80">Personalized Sales Automation</p>
              </div>
              <button onClick={() => setEmailModalId(null)} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 flex overflow-hidden">
              <div className="w-3/5 p-10 border-r border-slate-100 overflow-y-auto flex flex-col">
                <div className="space-y-6 flex-1">
                  <div className={`bg-slate-50 p-6 rounded-3xl border border-slate-100 ${!userPermissions.canEmail ? 'opacity-50 grayscale pointer-events-none' : ''}`}>
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center">AI 작성 가이드</label>
                    </div>
                    {!userPermissions.canEmail && <p className="text-[11px] font-black text-rose-500 mb-2">권한이 없습니다. (canEmail: false)</p>}
                    <textarea value={emailDirection} onChange={(e) => setEmailDirection(e.target.value)} placeholder="예: 우리 회사의 최근 실적을 강조하고, 미팅 제안을 포함해줘" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-24 resize-none" />
                    <div className="mt-4 flex justify-end">
                      <button onClick={() => handleGenerateEmail(emailProspect)} disabled={isGeneratingEmail || !userPermissions.canEmail} className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-black transition-all shadow-lg ${isGeneratingEmail || !userPermissions.canEmail ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'}`}>
                        <span>{isGeneratingEmail ? 'AI 생성 중...' : 'AI 이메일 초안 생성'}</span>
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4 pt-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">이메일 제목</label>
                      <input type="text" value={emailDraft.subject} onChange={(e) => setEmailDraft({...emailDraft, subject: e.target.value})} readOnly={isRefiningEmail} placeholder="예: 귀사의 사업 확장에 기여할 수 있는 협력 제안" className={`w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${isRefiningEmail ? 'opacity-50 cursor-not-allowed' : ''}`} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">이메일 본문</label>
                      <textarea value={emailDraft.body} onChange={(e) => setEmailDraft({...emailDraft, body: e.target.value})} readOnly={isRefiningEmail} placeholder="예: 안녕하세요, 귀사의 최근 사업 성과에 깊은 인상을 받아 연락드립니다..." className={`w-full px-6 py-6 bg-slate-50 border border-slate-200 rounded-3xl text-sm leading-relaxed text-slate-700 h-[350px] resize-none ${isRefiningEmail ? 'opacity-50 cursor-not-allowed' : ''}`} />
                    </div>
                    {/* === Wait/Resume 승인 플로우 UI (n8n 워크플로우 준비 후 활성화) ===
                    {emailDraft.body && approvalStatus === 'pending' && resumeUrl && (
                      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                          <span className="text-xs font-black text-indigo-700 uppercase tracking-wider">AI 초안 검토 대기중</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button onClick={handleApproveEmail} disabled={isApproving} className={`px-6 py-3 rounded-2xl text-xs font-black transition-all ${isApproving ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-100'}`}>
                            {isApproving ? '승인 처리 중...' : '초안 승인'}
                          </button>
                          <div className="flex-1 flex items-center gap-2">
                            <input type="text" value={rejectComment} onChange={(e) => setRejectComment(e.target.value)} placeholder="수정 요청: 예) 톤을 좀 더 공손하게, 가격 부분 강조" className="flex-1 px-4 py-3 bg-white border border-rose-200 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-400 transition-all" />
                            <button onClick={handleRejectEmail} disabled={isRejecting || !rejectComment.trim()} className={`px-5 py-3 rounded-2xl text-xs font-black whitespace-nowrap transition-all ${isRejecting || !rejectComment.trim() ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-100'}`}>
                              {isRejecting ? 'AI 수정 중...' : '수정 요청'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {emailDraft.body && approvalStatus === 'approved' && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
                        <svg className="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                        <span className="text-xs font-black text-emerald-700">초안이 승인되었습니다. 이메일을 전송하거나 이력에 저장하세요.</span>
                      </div>
                    )}
                    */}
                    {emailDraft.body && (
                      <div className="flex items-center gap-3">
                        <input type="text" value={refineDirection} onChange={(e) => setRefineDirection(e.target.value)} placeholder="예: 톤을 좀 더 공손하게 바꿔줘, 가격 부분을 강조해줘" className="flex-1 px-5 py-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all" />
                        <button onClick={() => handleRefineEmail(emailProspect)} disabled={isRefiningEmail || !refineDirection.trim() || !userPermissions.canEmail} className={`px-5 py-3 rounded-2xl text-xs font-black whitespace-nowrap transition-all ${isRefiningEmail || !refineDirection.trim() || !userPermissions.canEmail ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-100'}`}>
                          {isRefiningEmail ? 'AI 수정 중...' : 'AI 수정 요청'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="pt-6 space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">수신 이메일</label>
                    <input
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="예: purchasing@company.com"
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                  <div className="flex justify-end items-center gap-3">
                    <button onClick={() => saveEmailHistory(emailProspect.id)} disabled={!emailDraft.subject || !emailDraft.body} className="px-8 py-3 rounded-2xl text-sm font-black bg-emerald-600 text-white shadow-xl hover:bg-emerald-700 disabled:opacity-30">이메일 이력 저장</button>
                    <button onClick={() => handleSendEmail(emailProspect.id)} disabled={isSendingEmail || !emailDraft.subject || !emailDraft.body || !recipientEmail.trim()} className="px-8 py-3 rounded-2xl text-sm font-black bg-indigo-600 text-white shadow-xl hover:bg-indigo-700 disabled:opacity-30">
                      {isSendingEmail ? '전송 중...' : '실제 이메일 전송'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="w-2/5 bg-slate-50 p-10 overflow-y-auto">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">발송 및 작성 이력</h4>
                <div className="space-y-6">
                  {(emailProspect.emails || []).map((email) => (
                    <div key={email.id} onClick={() => loadEmailToEditor(email)} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${email.status === 'SENT' ? 'bg-emerald-100 text-emerald-700' : email.status === 'FAILED' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                          {email.status === 'SENT' ? '발송됨' : email.status === 'FAILED' ? '실패' : '초안'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{formatDate(email.timestamp)}</span>
                      </div>
                      <h5 className="text-sm font-bold text-slate-900 mb-1 truncate pr-6">{email.subject}</h5>
                      {email.recipient && <p className="text-[10px] text-indigo-500 font-bold mb-2">{email.recipient}</p>}
                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{email.body}</p>
                      <p className="text-[9px] text-indigo-400 font-bold mt-2 opacity-0 group-hover:opacity-100 transition-opacity">클릭하여 편집기에 불러오기</p>
                    </div>
                  ))}
                  {(emailProspect.emails || []).length === 0 && (
                    <div className="py-16 text-center">
                      <p className="text-xs text-slate-400 font-bold">이메일 이력이 없습니다.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">캠페인 관리: {session.segment}</h2>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <th className="px-6 py-4">회사 정보</th>
              <th className="px-6 py-4 text-center">진행 상태</th>
              <th className="px-6 py-4 text-center">이메일 / 메모</th>
              <th className="px-6 py-4 text-right">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {localProspects.map((prospect) => (
              <tr key={prospect.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-6 py-5">
                  <span className="font-bold text-slate-900 cursor-pointer" onClick={() => onViewDetail(prospect)}>{prospect.companyName}</span>
                  <div className="text-xs text-slate-400">{prospect.industry}</div>
                </td>
                <td className="px-6 py-5 text-center">
                  <select value={prospect.status} onChange={(e) => handleStatusChange(prospect.id, e.target.value as ProspectStatus)} className="text-xs font-black bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-indigo-600 outline-none">
                    {Object.values(ProspectStatus).map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
                  </select>
                </td>
                <td className="px-6 py-5 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <button onClick={() => setEmailModalId(prospect.id)} className={`w-9 h-9 flex items-center justify-center rounded-xl border ${prospect.emails?.length ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 hover:border-indigo-300'}`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth={2.5}/></svg>
                    </button>
                    <button onClick={() => setMemoModalId(prospect.id)} className={`w-9 h-9 flex items-center justify-center rounded-xl border ${prospect.memos?.length ? 'bg-amber-500 text-white' : 'bg-white text-slate-400 hover:border-amber-300'}`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth={2.5}/></svg>
                    </button>
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <button onClick={() => removeLocalProspect(prospect.id)} className="p-2 text-slate-400 hover:text-rose-600 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth={2}/></svg></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CampaignManagerView;
