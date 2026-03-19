'use client';

import { useState, FormEvent, useMemo, useCallback, memo } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import { useSapSync } from '@/hooks/useSapSync';
import { SapSyncResponse } from '@/types/legacy-erp-sap';

const CollapsibleEmailPreview = memo(({ body }: { body: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const sanitizedHtml = useMemo(() => {
    return DOMPurify.sanitize(body, {
      ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'p', 'ul', 'li', 'strong', 'em', 'br', 'hr', 'span', 'div'],
      ALLOWED_ATTR: ['style', 'class']
    });
  }, [body]);

  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
      <button
        onClick={toggleExpanded}
        className="w-full bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between hover:bg-gray-200 transition text-left"
        aria-expanded={isExpanded}
        aria-controls="email-preview-content"
      >
        <h4 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
          <span aria-hidden="true">📨</span>
          <span>이메일 내용 미리보기</span>
        </h4>
        <span className="text-gray-500 text-sm" aria-hidden="true">
          {isExpanded ? '▼' : '▶'}
        </span>
      </button>
      {isExpanded && (
        <div
          id="email-preview-content"
          className="p-4 text-sm email-preview border-t border-gray-100"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      )}
    </div>
  );
});

CollapsibleEmailPreview.displayName = 'CollapsibleEmailPreview';

export default function SyncForm() {
  const [email, setEmail] = useState('');
  const { isLoading, response, error, syncData } = useSapSync();

  const handleSubmit = useCallback(async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await syncData(email);
  }, [email, syncData]);

  const getSalesforceStatus = useCallback((ops: SapSyncResponse['operations']) => {
    return ops.salesforce_update || ops.salesforce_create;
  }, []);

  return (
    <div className="h-full bg-gray-50 overflow-y-auto custom-scrollbar">
      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-2 gap-8">
          {/* Left Column: Form */}
          <div className="col-span-1">
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <span>📧</span>
                  <span>사원 정보 조회</span>
                </h2>
              </div>

              <div className="p-6">
                <p className="text-gray-600 text-sm mb-6">
                  이메일 주소를 입력하여 SAP SuccessFactors에서 사원 정보를 조회하고 Salesforce/PostgreSQL에 동기화합니다.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      이메일 주소 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="user@example.com"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                    />
                    <p className="mt-1.5 text-xs text-gray-500">
                      동기화 결과를 받을 이메일 주소를 입력하세요.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white py-2.5 px-6 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 text-sm"
                    aria-busy={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true"></div>
                        <span aria-live="polite">처리 중...</span>
                      </>
                    ) : (
                      '데이터 동기화 시작'
                    )}
                  </button>
                </form>

                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
                  <p className="text-xs text-gray-700 leading-relaxed">
                    💡 <strong>처리 프로세스:</strong> SAP 조회 → PostgreSQL 저장 → Salesforce 동기화 → 이메일 발송
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="col-span-1">
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <span>📊</span>
                  <span>처리 결과</span>
                </h2>
              </div>

              <div className="p-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex items-start gap-3">
                      <span className="text-xl">❌</span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-red-800 mb-1 text-sm">오류 발생</h3>
                        <p className="text-red-600 text-sm">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                {response && response.status === 'success' && (
                  <div className="space-y-5">
                    <div className="bg-green-50 border border-green-200 rounded-md p-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">✅</span>
                        <p className="font-medium text-green-800 text-sm">{response.message}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900 text-sm">시스템 연동 상태</h4>
                      <div className="space-y-2">
                        <OperationStatus
                          name="PostgreSQL"
                          success={response.operations.postgre_insert}
                        />
                        <OperationStatus
                          name="Salesforce"
                          success={getSalesforceStatus(response.operations)}
                          detail={
                            response.operations.salesforce_update
                              ? 'Update'
                              : response.operations.salesforce_create
                              ? 'Create'
                              : undefined
                          }
                        />
                      </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 text-sm flex items-center gap-2">
                        <span>📧</span>
                        <span>이메일 알림</span>
                      </h4>
                      <div className="space-y-2">
                        <InfoRow label="제목" value={response.email_notification.subject} />
                        <InfoRow label="수신자" value={response.email_notification.sent_to} />
                      </div>
                    </div>

                    <CollapsibleEmailPreview body={response.email_notification.body} />
                  </div>
                )}

                {!response && !error && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <p className="text-gray-500 text-sm">
                      이메일 주소를 입력하고<br />
                      데이터 동기화를 시작하세요.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OperationStatusProps {
  name: string;
  success: boolean;
  detail?: string;
}

const OperationStatus = memo(({ name, success, detail }: OperationStatusProps) => {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="font-medium text-gray-800 text-sm">{name}</span>
        {detail && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
            {detail}
          </span>
        )}
      </div>
      <span
        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
          success
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
        }`}
        role="status"
        aria-label={success ? '성공' : '실패'}
      >
        {success ? '성공 ✓' : '실패 ✗'}
      </span>
    </div>
  );
});

OperationStatus.displayName = 'OperationStatus';

const InfoRow = memo(({ label, value }: { label: string; value: string }) => {
  return (
    <div className="flex items-start text-sm">
      <span className="font-medium text-gray-600 w-16 flex-shrink-0">{label}:</span>
      <span className="text-gray-800 flex-1">{value}</span>
    </div>
  );
});

InfoRow.displayName = 'InfoRow';
