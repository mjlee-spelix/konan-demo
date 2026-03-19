'use client';

interface SettingsPanelProps {
  apiUrl: string;
  onApiUrlChange: (v: string) => void;
  inputText: string;
  onInputTextChange: (v: string) => void;
  sending: boolean;
  onSend: () => void;
  onClear: () => void;
  onOpenLog: () => void;
  children?: React.ReactNode;
}

export default function SettingsPanel({
  apiUrl,
  onApiUrlChange,
  inputText,
  onInputTextChange,
  sending,
  onSend,
  onClear,
  onOpenLog,
  children,
}: SettingsPanelProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 입력 카드 */}
      <div className="rounded-[14px] border border-[#1f2a3a] bg-[#101826] shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <div className="grid grid-cols-1 gap-3 px-4 py-3.5">
          {/* Sample selector slot */}
          {children}

          {/* Question textarea */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#b9c8dd]">질문</label>
            <textarea
              value={inputText}
              onChange={(e) => onInputTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="AI 도입 시나리오를 구체적으로 적어주세요. 에이전트는 의무 트리거, 리스크 레벨, 권장 통제를 답변합니다."
              className="min-h-[100px] w-full resize-y rounded-lg border border-[#263447] bg-[#0c121b] px-3 py-2.5 text-sm leading-relaxed text-[#e6eef7] outline-none focus:border-[#3d5a86]"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onSend}
              disabled={sending}
              className="rounded-lg bg-[#1b3357] px-4 py-2 text-sm font-bold text-[#e6eef7] hover:bg-[#22406f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? '처리 중...' : '전송'}
            </button>
            <button
              onClick={onClear}
              className="rounded-lg bg-[#2a1414] px-4 py-2 text-sm font-bold text-[#e6eef7] hover:bg-[#351a1a]"
            >
              대화 지우기
            </button>
            <button
              onClick={onOpenLog}
              className="ml-auto rounded-lg border border-[#263447] px-3 py-2 text-xs text-[#7a9bbd] hover:text-[#5cb9f2]"
            >
              API 로그
            </button>
          </div>
        </div>
      </div>

      {/* 파이프라인 정보 */}
      <div className="rounded-[14px] border border-[#1f2a3a] bg-[#101826] px-5 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <div className="mb-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-[#0c121b] px-2 py-2.5">
            <div className="text-lg font-bold text-[#5cb9f2]">3단계</div>
            <div className="text-[10px] text-[#7a9bbd]">자동 분류</div>
          </div>
          <div className="rounded-lg bg-[#0c121b] px-2 py-2.5">
            <div className="text-lg font-bold text-[#4ec990]">RAG</div>
            <div className="text-[10px] text-[#7a9bbd]">법령 검색</div>
          </div>
          <div className="rounded-lg bg-[#0c121b] px-2 py-2.5">
            <div className="text-lg font-bold text-[#e0a754]">L/M/H</div>
            <div className="text-[10px] text-[#7a9bbd]">리스크 등급</div>
          </div>
        </div>

        <details className="group text-[12px] text-[#7a9bbd]">
          <summary className="cursor-pointer select-none font-semibold text-[#9bb0ca] hover:text-[#5cb9f2]">
            처리 파이프라인
          </summary>
          <ol className="mt-2 list-inside list-decimal space-y-1 pl-1 leading-relaxed">
            <li>
              <strong className="text-[#b9c8dd]">Action Classifier</strong> — 질문을 ACTION /
              NO_ACTION / INSUFFICIENT로 분류
            </li>
            <li>
              <strong className="text-[#b9c8dd]">Router</strong> — 분류 결과에 따라 3가지
              경로로 분기
            </li>
            <li>
              <strong className="text-[#4ec990]">ACTION</strong> → RAG Agent가 AI기본법
              벡터DB를 검색해 의무·리스크·통제 분석
            </li>
            <li>
              <strong className="text-[#5cb9f2]">NO_ACTION</strong> → 질문 가이드 + 예시 질문
              템플릿 제공
            </li>
            <li>
              <strong className="text-[#e0a754]">INSUFFICIENT</strong> → 정보 수집 질문 6개
              제시
            </li>
          </ol>
        </details>
      </div>

      {/* Webhook URL */}
      <div className="rounded-[14px] border border-[#1f2a3a] bg-[#101826] px-4 py-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <label className="mb-1 block text-xs font-semibold text-[#b9c8dd]">
          Webhook URL
        </label>
        <input
          type="text"
          value={apiUrl}
          onChange={(e) => onApiUrlChange(e.target.value)}
          className="w-full rounded-lg border border-[#263447] bg-[#0c121b] px-3 py-2.5 text-sm text-[#e6eef7] outline-none focus:border-[#3d5a86]"
        />
      </div>

      {/* 기술 스택 */}
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        {['n8n', 'Ollama', 'PGVector', 'RAG', 'gpt-oss'].map((t) => (
          <span
            key={t}
            className="rounded-full border border-[#1f2a3a] bg-[#0c121b] px-2 py-0.5 text-[10px] text-[#556a82]"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
