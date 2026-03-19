'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import type { ConfigData, ResultState } from './types';
import { WEBHOOKS } from './constants';
import { CollapsiblePanel, InfoBox, ActionButton, ResultBox } from './ui-components';

export default function ResearchPanel({ config }: { config: ConfigData | null }) {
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
        1. Search Tool로 뉴스 검색<br>
        2. (필요시) Price Tool로 가격 조회<br>
        3. JSON 데이터 생성 및 저장
        <br>예상 소요 시간: 30초~2분<br><small>※ 실패 시 자동 재시도가 진행됩니다.</small>`,
    });
    setLoading(true);

    try {
      const res = await fetch(WEBHOOKS.research, {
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

      const sentiment = data.sentiment || 'N/A';
      setResult({
        type: 'success',
        message: `
          Market Research가 완료되었습니다!<br><br>
          <div style="margin-top: 15px; padding: 12px; background: rgba(76, 175, 80, 0.1); border-left: 4px solid #4CAF50; border-radius: 4px;">
            <strong>수집된 데이터</strong><br>
            <strong>Price:</strong> ${data.price || 'N/A'}<br>
            <strong>Sentiment:</strong> ${sentiment}<br>
            <strong>Key Topic:</strong> ${data.key_topic || 'N/A'}<br>
            <strong>Source:</strong> ${data.source_info || 'Unknown'}<br>
            <strong>Summary:</strong><br>
            <div style="margin-top: 5px; padding: 8px; background: rgba(255,255,255,0.5); border-radius: 3px; font-size: 0.9em;">
              ${data.summary || 'N/A'}
            </div>
          </div>`,
      });
    } catch (err) {
      setResult({ type: 'error', message: `실행 실패: ${err instanceof Error ? err.message : '알 수 없는 오류'}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <CollapsiblePanel title="Market Research Agent" icon={<Search size={16} className="text-blue-600" />}>
      <div className="space-y-4">
        <InfoBox variant="primary">
          <p>SerpAPI로 뉴스 검색 → Price Tool → JSON 데이터 생성 → Google Sheets 저장</p>
        </InfoBox>

        <ActionButton
          onClick={handleRun}
          loading={loading}
          variant="primary"
          tooltip={
            <>
              <p className="font-semibold mb-2">Market Research Agent 안내</p>
              <p className="mb-2">수집된 데이터는 Google Sheets <code className="text-xs bg-slate-100 px-1 rounded">search</code> 시트에 자동 저장됩니다.</p>
              <div className="border-t border-slate-200 my-2" />
              <p className="font-semibold mb-1">수집 데이터 항목</p>
              <ul className="list-disc list-inside space-y-0.5 text-sm pl-2">
                <li>가격 정보 (Price)</li>
                <li>시장 감성 분석 (Sentiment)</li>
                <li>핵심 토픽 (Key Topic)</li>
                <li>출처 정보 (Source Info)</li>
                <li>종합 요약 (Summary)</li>
              </ul>
              <div className="border-t border-slate-200 my-2" />
              <a
                href="https://docs.google.com/spreadsheets/d/1_W52qhI_55_0eYXTwQm39MInD132nprCfA1HxJZEhOA/edit#gid=0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline text-sm"
              >
                Google Sheets &apos;search&apos; 시트 열기
              </a>
            </>
          }
        >
          Market Research 실행
        </ActionButton>

        {result && <ResultBox {...result} />}
      </div>
    </CollapsiblePanel>
  );
}
