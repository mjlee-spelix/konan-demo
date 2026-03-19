'use client';

import React, { useState, useCallback } from 'react';
import { X, Loader2 } from 'lucide-react';
import type { ConfigData, ResultState } from './types';
import { WEBHOOKS, GOOGLE_SHEETS_URL } from './constants';
import { FormField, ResultBox, InfoBox } from './ui-components';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdate: (config: ConfigData) => void;
}

export default function ConfigModal({ isOpen, onClose, onConfigUpdate }: ConfigModalProps) {
  const [configId, setConfigId] = useState('');
  const [department, setDepartment] = useState('');
  const [keyword, setKeyword] = useState('Gold');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  const ensureId = useCallback(() => {
    if (!configId) {
      const id = Date.now().toString();
      setConfigId(id);
      return id;
    }
    return configId;
  }, [configId]);

  const validate = () => {
    if (!department || !keyword || !description || !email) {
      setResult({ type: 'error', message: '모든 필수 항목을 입력해주세요.' });
      return false;
    }
    return true;
  };

  const handleSetConfig = () => {
    if (!validate()) return;
    const id = ensureId();
    const configData: ConfigData = { id, department, keyword, description, target_email: email };
    setResult({
      type: 'info',
      message: `✅ Configuration 설정 완료!<br><br><strong>설정 내용:</strong><br>• ID: ${id}<br>• 부서: ${department}<br>• Keyword: ${keyword}<br>• 조사 초점: ${description}<br>• Email: ${email}<br><br>→ 이제 Agent를 실행할 수 있습니다.<br><small>※ Google Sheets에는 저장되지 않습니다.</small>`,
    });
    onConfigUpdate(configData);
  };

  const handleSaveConfig = async () => {
    if (loading || !validate()) return;
    const id = ensureId();
    setLoading(true);
    try {
      const res = await fetch(WEBHOOKS.saveConfig, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, department, keyword, description, target_email: email }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const configData: ConfigData = { id, department, keyword, description, target_email: email };
      setResult({
        type: 'success',
        message: `✅ Google Sheets 저장 완료!<br><br><strong>저장 내용:</strong><br>• ID: ${id}<br>• 부서: ${department}<br>• Keyword: ${keyword}<br>• 조사 초점: ${description}<br>• Email: ${email}${data ? `<br><br><small>응답: ${JSON.stringify(data).slice(0, 200)}</small>` : ''}`,
      });
      onConfigUpdate(configData);
    } catch (err) {
      setResult({ type: 'error', message: `저장 실패: ${err instanceof Error ? err.message : '알 수 없는 오류'}` });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto pointer-events-auto custom-scrollbar"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between z-10">
            <h2 className="text-sm lg:text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="w-1 h-4 bg-indigo-500 rounded" />
              Configuration 설정
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <FormField label="User ID" value={configId} onChange={setConfigId} placeholder="자동 생성 (비워두면 자동)" />
            <FormField label="부서" value={department} onChange={setDepartment} placeholder="예: 개발" required />
            <FormField label="Keyword" value={keyword} onChange={setKeyword} placeholder="예: Gold" required />
            <FormField label="조사 초점 (Description)" value={description} onChange={setDescription} placeholder="예: Gold price trends" required />
            <FormField label="Target Email" value={email} onChange={setEmail} placeholder="예: user@example.com" required type="email" />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSetConfig}
                className="flex-1 px-4 py-2.5 text-sm lg:text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-all hover:shadow-md"
              >
                Configuration 설정
              </button>
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={loading}
                className="flex-1 px-4 py-2.5 text-sm lg:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading && <Loader2 size={14} className="animate-spin" />}
                Configuration 저장
              </button>
            </div>

            {result && <ResultBox {...result} />}

            <InfoBox>
              <p>💡 <strong>[Configuration 설정]</strong>: 메모리에만 저장 (테스트용)</p>
              <p>💾 <strong>[Configuration 저장]</strong>: Google Sheets에 저장</p>
              <br />
              <a href={GOOGLE_SHEETS_URL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">
                📄 Google Sheets &apos;configuration&apos; 시트 열기
              </a>
            </InfoBox>
          </div>
        </div>
      </div>
    </>
  );
}
