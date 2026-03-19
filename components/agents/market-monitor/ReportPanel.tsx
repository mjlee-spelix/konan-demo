'use client';

import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import type { ConfigData, ResultState } from './types';
import { WEBHOOKS } from './constants';
import { CollapsiblePanel, InfoBox, ActionButton, ResultBox } from './ui-components';

export default function ReportPanel({ config }: { config: ConfigData | null }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  const handleRun = async () => {
    if (loading) return;
    if (!config) {
      setResult({ type: 'error', message: 'Configuration을 먼저 설정해주세요.' });
      return;
    }

    setResult({
      type: 'info',
      message: `
        실행 중입니다...<br><br>
        <strong>진행 단계:</strong><br>
        1. Google Sheets에서 과거 데이터 조회 (ID + Keyword 필터링)<br>
        2. Key Topic 기반 추가 검색<br>
        3. 5가지 섹션 리포트 생성<br>
        4. 이메일 발송
        <br>예상 소요 시간: 1~3분<br><small>※ 실패 시 자동 재시도가 진행됩니다.</small>`,
    });
    setLoading(true);

    try {
      const res = await fetch(WEBHOOKS.report, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: config.id,
          department: config.department,
          keyword: config.keyword,
          description: config.description,
          target_email: config.target_email,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const fullReport = data.report || 'N/A';
      const reportPreview = fullReport.length > 300 ? fullReport.slice(0, 300) + '...' : fullReport;

      setResult({
        type: 'success',
        message: `
          Report가 성공적으로 생성되어 이메일로 전송되었습니다!<br><br>
          <div style="margin-top: 15px; padding: 12px; background: rgba(156, 39, 176, 0.1); border-left: 4px solid #9C27B0; border-radius: 4px;">
            <strong>리포트 미리보기</strong><br><br>
            <div style="margin-top: 8px; padding: 10px; background: rgba(255,255,255,0.7); border-radius: 3px; font-size: 0.9em; white-space: pre-wrap; max-height: 200px; overflow-y: auto;">
${reportPreview}
            </div>
          </div>
          <br>
          <details style="margin-top: 10px;">
            <summary style="cursor: pointer; color: #666;">전체 리포트 보기 (클릭)</summary>
            <pre style="margin-top: 10px; font-size: 0.85em; white-space: pre-wrap; max-height: 500px; overflow-y: auto; padding: 10px; background: #f5f5f5; color: #333; border-radius: 4px;">${fullReport}</pre>
          </details>`,
      });
    } catch (err) {
      setResult({ type: 'error', message: `실행 실패: ${err instanceof Error ? err.message : '알 수 없는 오류'}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <CollapsiblePanel title="Report Agent" icon={<FileText size={16} className="text-amber-600" />}>
      <div className="space-y-4">
        <InfoBox variant="warning">
          <p><strong>Market Research를 먼저 1회 이상 실행한 후 사용하세요.</strong></p>
          <p>Google Sheets 데이터 조회 → 5가지 섹션 리포트 생성 → 이메일 발송</p>
        </InfoBox>

        <ActionButton
          onClick={handleRun}
          loading={loading}
          variant="tertiary"
          tooltip={
            <>
              <p className="font-semibold mb-2">Report Agent 안내</p>
              <p className="mb-2">Google Sheets의 과거 데이터를 기반으로 5가지 섹션의 한국어 리포트를 생성하여 이메일로 발송합니다.</p>
              <div className="border-t border-slate-200 my-2" />
              <p className="font-semibold mb-1">리포트 구성 (5가지 섹션)</p>
              <ol className="list-decimal list-inside space-y-0.5 text-sm pl-2">
                <li>시장 개요 및 현황</li>
                <li>가격 동향 분석</li>
                <li>시장 심리 및 감성 분석</li>
                <li>주요 이슈 및 토픽</li>
                <li>전망 및 제언</li>
              </ol>
              <div className="border-t border-slate-200 my-2" />
              <p className="text-sm"><strong>주의:</strong> Market Research를 먼저 1회 이상 실행해야 데이터가 있습니다.</p>
            </>
          }
        >
          Report Agent 실행
        </ActionButton>

        {result && <ResultBox {...result} />}
      </div>
    </CollapsiblePanel>
  );
}
