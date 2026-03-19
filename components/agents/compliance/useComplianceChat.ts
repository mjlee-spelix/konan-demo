'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { ChatMessage, LogEntry, StepStatus, HttpMeta, ProgressState } from './types';
import { WEBHOOK_URL } from './constants';

function pickAnswer(data: unknown): string {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const d = data as Record<string, unknown>;
    const candidates = [
      d.output,
      d.text,
      d.content,
      d.response,
      (d.message as Record<string, unknown> | undefined)?.content,
      (d.data as Record<string, unknown> | undefined)?.output,
      (d.data as Record<string, unknown> | undefined)?.text,
      d.result,
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim()) return c.trim();
    }
  }
  if (Array.isArray(data) && data.length > 0) {
    return pickAnswer(data[0]);
  }
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
}

export function useComplianceChat() {
  const [apiUrl, setApiUrl] = useState(WEBHOOK_URL);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      who: 'SYSTEM',
      text: 'AI기본법 컴플라이언스 사전 진단 서비스입니다. AI 도입 시나리오를 입력하면 의무 트리거, 리스크 레벨, 권장 통제를 분석해 드립니다. (Ctrl+Enter로 전송)',
      type: 'system',
    },
  ]);
  const [status, setStatus] = useState('대기 중');
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [steps, setSteps] = useState<StepStatus>({
    prepare: '',
    connect: '',
    wait: '',
    receive: '',
    parse: '',
  });
  const [progress, setProgress] = useState<ProgressState>({ mode: 'reset', pct: 0 });
  const [httpMeta, setHttpMeta] = useState<HttpMeta>({
    status: 'HTTP: -',
    latency: 'Latency: -',
    bytes: 'Bytes: -',
  });
  const [timerDisplay, setTimerDisplay] = useState('0.0s');
  const [timerActive, setTimerActive] = useState(false);
  const [sending, setSending] = useState(false);

  const timerStartRef = useRef(0);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef('');

  useEffect(() => {
    sessionIdRef.current = crypto.randomUUID();
  }, []);

  const logWithTs = useCallback((icon: string, text: string, cls: string = '') => {
    const ts = timerStartRef.current
      ? ((performance.now() - timerStartRef.current) / 1000).toFixed(2) + 's'
      : '0.00s';
    setLogEntries((prev) => [...prev, { ts, icon, text, cls }]);
  }, []);

  const startTimer = useCallback(() => {
    timerStartRef.current = performance.now();
    setTimerActive(true);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      const s = ((performance.now() - timerStartRef.current) / 1000).toFixed(1);
      setTimerDisplay(s + 's');
    }, 100);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    const s = ((performance.now() - timerStartRef.current) / 1000).toFixed(1);
    setTimerDisplay(s + 's');
    setTimerActive(false);
  }, []);

  const clearAll = useCallback(() => {
    setMessages([]);
    setLogEntries([]);
    setSteps({ prepare: '', connect: '', wait: '', receive: '', parse: '' });
    setProgress({ mode: 'reset', pct: 0 });
    setTimerDisplay('0.0s');
    setTimerActive(false);
    setHttpMeta({ status: 'HTTP: -', latency: 'Latency: -', bytes: 'Bytes: -' });
    setStatus('대기 중');
  }, []);

  const send = useCallback(async () => {
    if (!apiUrl.trim()) return alert('API URL을 입력하세요.');
    if (!inputText.trim()) return alert('질문을 입력하세요.');

    setSending(true);
    setLogEntries([]);
    setSteps({ prepare: '', connect: '', wait: '', receive: '', parse: '' });
    setProgress({ mode: 'reset', pct: 0 });
    startTimer();

    setMessages((prev) => [...prev, { who: 'USER', text: inputText.trim(), type: 'user' }]);
    setStatus('요청 중...');

    // Step 1: 요청 준비
    setSteps((s) => ({ ...s, prepare: 'active' }));
    setProgress({ mode: 'set', pct: 5 });

    const body = {
      chatInput: inputText.trim(),
      sessionId: sessionIdRef.current,
      action: 'sendMessage',
    };
    const bodyStr = JSON.stringify(body);

    logWithTs('📦', 'POST ' + apiUrl.trim(), 'info');
    logWithTs('📦', 'Body: ' + bodyStr.slice(0, 120) + (bodyStr.length > 120 ? '…' : ''));

    setSteps((s) => ({ ...s, prepare: 'done' }));
    setProgress({ mode: 'set', pct: 15 });

    // Step 2: 서버 연결
    setSteps((s) => ({ ...s, connect: 'active' }));
    logWithTs('🔗', '서버 연결 시도...', 'info');

    try {
      const fetchPromise = fetch(apiUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bodyStr,
      });

      setSteps((s) => ({ ...s, connect: 'done' }));
      setProgress({ mode: 'set', pct: 25 });
      logWithTs('✓', '요청 전송 완료', 'ok');

      // Step 3: 응답 대기
      setSteps((s) => ({ ...s, wait: 'active' }));
      setProgress({ mode: 'indeterminate', pct: 0 });
      logWithTs('⏳', 'AI 처리 대기 중...', 'info');

      const waitLogger = setInterval(() => {
        const elapsed = ((performance.now() - timerStartRef.current) / 1000).toFixed(0);
        logWithTs('⏳', elapsed + '초 경과 — 아직 대기 중...', 'warn');
      }, 30000);

      const res = await fetchPromise;
      clearInterval(waitLogger);

      setSteps((s) => ({ ...s, wait: 'done' }));
      setProgress({ mode: 'set', pct: 60 });
      logWithTs('✓', '응답 수신 (HTTP ' + res.status + ')', res.ok ? 'ok' : 'err');

      // Step 4: 응답 수신
      setSteps((s) => ({ ...s, receive: 'active' }));
      setProgress({ mode: 'set', pct: 70 });
      logWithTs('📥', '응답 바디 수신 중...', 'info');

      const rawText = await res.text();
      const bytes = new TextEncoder().encode(rawText).length;

      setProgress({ mode: 'set', pct: 80 });
      logWithTs('✓', '수신 완료 — ' + bytes + ' bytes', 'ok');

      const preview =
        rawText.length > 500
          ? rawText.slice(0, 500) + '… (' + rawText.length + ' chars)'
          : rawText;
      logWithTs('📄', 'Response: ' + preview);

      let data: unknown;
      try {
        data = JSON.parse(rawText);
        logWithTs('✓', 'JSON 파싱 성공', 'ok');
      } catch {
        data = { output: rawText };
        logWithTs('⚠', 'JSON 파싱 실패 → 텍스트로 처리', 'warn');
      }

      setSteps((s) => ({ ...s, receive: 'done' }));
      setProgress({ mode: 'set', pct: 85 });

      if (data && typeof data === 'object') {
        const d = data as Record<string, unknown>;
        if (d.action_type) logWithTs('🏷️', '분기: ' + String(d.action_type), 'info');
        if (d.reasoning) logWithTs('💬', '사유: ' + String(d.reasoning), 'info');
      }

      // Step 5: 파싱 완료
      setSteps((s) => ({ ...s, parse: 'active' }));
      setProgress({ mode: 'set', pct: 95 });

      const answer = pickAnswer(data);
      const isWorkflowError =
        !res.ok ||
        (typeof data === 'object' &&
          data !== null &&
          'message' in data &&
          String((data as Record<string, unknown>).message).toLowerCase().includes('error'));

      if (isWorkflowError) {
        setMessages((prev) => [
          ...prev,
          { who: 'AI', text: '응답이 원활하지 않습니다. 잠시 후 다시 시도해 주세요.', type: 'ai' },
        ]);
        logWithTs('⚠', '워크플로우 에러 감지: ' + answer, 'warn');
      } else {
        setMessages((prev) => [...prev, { who: 'AI', text: answer, type: 'ai' }]);
      }

      setSteps((s) => ({ ...s, parse: 'done' }));
      setProgress({ mode: 'set', pct: 100 });

      const elapsed = performance.now() - timerStartRef.current;
      setHttpMeta({
        status: 'HTTP: ' + res.status,
        latency: 'Latency: ' + Math.round(elapsed) + 'ms',
        bytes: 'Bytes: ' + bytes,
      });

      logWithTs('✅', '완료 — ' + (elapsed / 1000).toFixed(2) + 's / ' + bytes + ' bytes', 'ok');
      setStatus(
        res.ok
          ? '완료 (' + (elapsed / 1000).toFixed(1) + 's)'
          : '에러 응답 (HTTP ' + res.status + ')'
      );
    } catch (err) {
      setSteps((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next) as (keyof StepStatus)[]) {
          if (next[key] === 'active') next[key] = 'fail';
        }
        return next;
      });
      setProgress({ mode: 'set', pct: 100 });

      const errMsg = err instanceof Error ? err.message : String(err);
      setMessages((prev) => [...prev, { who: 'ERROR', text: errMsg, type: 'ai' }]);
      logWithTs('❌', errMsg, 'err');

      setHttpMeta({ status: 'HTTP: -', latency: 'Latency: -', bytes: 'Bytes: -' });
      setStatus('요청 실패');
    } finally {
      stopTimer();
      setSending(false);
    }
  }, [apiUrl, inputText, startTimer, stopTimer, logWithTs]);

  return {
    apiUrl, setApiUrl, inputText, setInputText, messages, status,
    logEntries, steps, progress, httpMeta, timerDisplay, timerActive,
    sending, send, clearAll,
  };
}
