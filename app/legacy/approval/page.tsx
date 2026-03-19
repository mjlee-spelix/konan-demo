'use client';

import { useState } from 'react';
import ApprovalSection from '@/components/legacy/approval/ApprovalSection';
import ApprovalInboxSection from '@/components/legacy/approval/ApprovalInboxSection';
import { Person, ApprovalDocument } from '@/types/legacy-approval';
import { config } from '@/lib/legacy-approval-config';
import { logger } from '@/lib/logger';

interface ApprovalListItem {
  id: string;
  title: string;
  submittedBy: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export default function ApprovalPage() {
  const [latestRecord, setLatestRecord] = useState<{ name: string; title: string } | undefined>();

  const searchPersons = async (firstName: string, lastName: string): Promise<Person[]> => {
    logger.info('Searching persons', { firstName, lastName });

    try {
      const response = await fetch(config.webhooks.searchPerson, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName }),
      });

      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();

      if (Array.isArray(data) && data[0]?.d?.results) {
        return data[0].d.results.map((item: Record<string, unknown>) => ({
          id: item.empId || Math.floor(Math.random() * 1000000).toString(),
          firstName: item.firstName,
          lastName: item.lastName,
          email: item.email,
          department: item.department,
          position: item.position || 'N/A',
        }));
      }
      return data.persons || [];
    } catch (error) {
      logger.error('Search error', error);
      throw error;
    }
  };

  const submitApproval = async (document: Partial<ApprovalDocument>): Promise<void> => {
    logger.info('Submitting approval', { title: document.title, status: document.status });

    try {
      const response = await fetch(config.webhooks.submitApproval, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selected_employee: {
            empId: null,
            firstName: 'User',
            lastName: 'Name',
            email: document.email,
            department: 'N/A',
            hireDate: null,
          },
          approval_title: document.title,
          approval_context: document.content,
        }),
      });

      if (!response.ok) throw new Error('Submit failed');

      if (document.status === 'pending') {
        setLatestRecord({
          name: document.email || 'Unknown',
          title: document.title || 'Untitled',
        });
      }

      logger.info('Approval submitted successfully');
    } catch (error) {
      logger.error('Submit error', error);
      throw error;
    }
  };

  const loadApprovals = async (): Promise<ApprovalListItem[]> => {
    logger.info('Loading approvals');

    try {
      const response = await fetch(config.webhooks.getApprovals, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Load failed');

      const data = await response.json();
      return data.approvals || [];
    } catch (error) {
      logger.error('Load error', error);

      return [
        {
          id: '1',
          title: '비용 처리 신청',
          submittedBy: '김철수',
          submittedAt: new Date().toISOString(),
          status: 'pending',
        },
        {
          id: '2',
          title: '휴가 신청서',
          submittedBy: '이영희',
          submittedAt: new Date(Date.now() - 86400000).toISOString(),
          status: 'approved',
        },
      ];
    }
  };

  const loadDocument = async (id: string): Promise<ApprovalDocument | null> => {
    logger.info('Loading document', { id });

    try {
      const response = await fetch(config.webhooks.getApprovals, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error('Load document failed');

      const data = await response.json();
      return data.document;
    } catch (error) {
      logger.error('Load document error', error);

      return {
        id,
        email: 'test@example.com',
        title: '비용 처리 신청',
        content: '출장 경비 처리를 요청드립니다.\n\n- 출장 날짜: 2026-03-05\n- 출장 목적: 고객사 미팅\n- 총 비용: 500,000원\n\n상세 내역은 첨부 파일을 참고해주세요.',
        status: 'pending',
        submittedBy: '김철수',
        submittedAt: new Date().toISOString(),
      };
    }
  };

  const updateApproval = async (
    id: string,
    status: 'approved' | 'rejected',
    feedback: string
  ): Promise<void> => {
    logger.info('Updating approval', { id, status });

    try {
      const response = await fetch(config.webhooks.updateApproval, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status,
          feedback,
          reviewedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) throw new Error('Update failed');

      logger.info('Approval updated successfully');
    } catch (error) {
      logger.error('Update error', error);
      throw error;
    }
  };

  return (
    <div className="h-full bg-gray-50 overflow-y-auto custom-scrollbar">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <ApprovalSection
          onSearch={searchPersons}
          onSubmit={submitApproval}
          latestRecord={latestRecord}
        />

        <hr className="border-t-2 border-gray-300 my-8" />

        <ApprovalInboxSection
          approvals={[]}
          onLoadApprovals={loadApprovals}
          onLoadDocument={loadDocument}
          onUpdateApproval={updateApproval}
        />
      </div>
    </div>
  );
}
