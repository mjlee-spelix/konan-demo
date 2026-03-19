'use client';

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';

interface Approval {
  id: string;
  title: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedBy: string;
  submittedAt: string;
}

interface ApprovalDocument {
  id: string;
  title: string;
  content: string;
}

interface ApprovalInboxSectionProps {
  approvals: Approval[];
  onLoadApprovals: () => Promise<Approval[]>;
  onLoadDocument: (id: string) => Promise<ApprovalDocument | null>;
  onUpdateApproval: (id: string, status: 'approved' | 'rejected', feedback: string) => Promise<void>;
}

export default function ApprovalInboxSection({
  approvals: initialApprovals,
  onLoadApprovals,
  onLoadDocument,
  onUpdateApproval
}: ApprovalInboxSectionProps) {
  const [approvals, setApprovals] = useState<Approval[]>(initialApprovals);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<ApprovalDocument | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadApprovals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadApprovals = async () => {
    setIsLoading(true);
    try {
      const data = await onLoadApprovals();
      setApprovals(data);
      logger.info('Approvals loaded', { count: data.length });
    } catch (error) {
      logger.error('Failed to load approvals', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectApproval = async (id: string) => {
    setSelectedId(id);
    logger.info('Loading document', { id });

    try {
      const doc = await onLoadDocument(id);
      setSelectedDocument(doc);
      logger.info('Document loaded', { id });
    } catch (error) {
      logger.error('Failed to load document', error);
      setSelectedDocument(null);
    }
  };

  const handleApprove = async () => {
    if (!selectedId) return;

    setIsProcessing(true);
    try {
      await onUpdateApproval(selectedId, 'approved', feedback);
      logger.info('Approval approved', { id: selectedId });
      await loadApprovals();
      setSelectedId(null);
      setSelectedDocument(null);
      setFeedback('');
    } catch (error) {
      logger.error('Failed to approve', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedId || !feedback.trim()) {
      logger.warn('Feedback is required for rejection');
      return;
    }

    setIsProcessing(true);
    try {
      await onUpdateApproval(selectedId, 'rejected', feedback);
      logger.info('Approval rejected', { id: selectedId });
      await loadApprovals();
      setSelectedId(null);
      setSelectedDocument(null);
      setFeedback('');
    } catch (error) {
      logger.error('Failed to reject', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section>
      {/* Top Section: Full-Width Approval List */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <span>📬</span>
              <span>협조 요청 목록</span>
            </h2>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : approvals.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">받은 요청이 없습니다</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {approvals.map((approval) => (
                  <div
                    key={approval.id}
                    onClick={() => handleSelectApproval(approval.id)}
                    className={`flex items-center justify-between p-4 border rounded-md cursor-pointer transition-all ${
                      selectedId === approval.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">{approval.title}</p>
                      <p className="text-xs text-gray-600">
                        {approval.submittedBy} · {new Date(approval.submittedAt).toLocaleDateString('ko-KR')}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${
                        approval.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : approval.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {approval.status === 'pending'
                        ? '대기'
                        : approval.status === 'approved'
                        ? '승인'
                        : '거부'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: 2-Column Grid (Document + Feedback/Actions) */}
      <div className="grid grid-cols-2 gap-8">
        {/* Left Column: Document Viewer */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>📄</span>
                <span>업무 협조 문서</span>
              </h2>
            </div>

            <div className="p-6">
              {selectedDocument ? (
                <>
                  <div className="mb-6 pb-6 border-b border-gray-200">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">제목</h3>
                    <p className="text-base text-gray-900">{selectedDocument.title}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">내용</h3>
                    <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-md border border-gray-200">
                      {selectedDocument.content}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-gray-500">문서를 선택하세요</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Feedback + Actions Combined */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>💬</span>
                <span>피드백</span>
              </h2>
            </div>

            <div className="p-6">
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={6}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                disabled={!selectedDocument || isProcessing}
                placeholder="피드백을 입력하세요..."
              />
              <p className="text-xs text-gray-500 mt-2">
                * 거부 시 피드백은 필수입니다
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>✅</span>
                <span>요청 처리</span>
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleApprove}
                  disabled={!selectedDocument || isProcessing}
                  className="flex items-center justify-center gap-2 bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>처리 중...</span>
                    </>
                  ) : (
                    <span>✅ 승인</span>
                  )}
                </button>
                <button
                  onClick={handleReject}
                  disabled={!selectedDocument || isProcessing || !feedback.trim()}
                  className="flex items-center justify-center gap-2 bg-red-600 text-white py-3 px-6 rounded-md hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>처리 중...</span>
                    </>
                  ) : (
                    <span>❌ 거부</span>
                  )}
                </button>
              </div>

              {!selectedDocument && (
                <p className="text-xs text-gray-500 mt-4 text-center">
                  문서를 선택한 후 처리할 수 있습니다
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
