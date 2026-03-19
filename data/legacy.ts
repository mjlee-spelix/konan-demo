import { Database, Server } from 'lucide-react';
import type { DemoItem } from '@/types';

export const LEGACY_LIST: DemoItem[] = [
  {
    id: 'legacy-erp-crm',
    title: 'ERP/CRM',
    desc: 'SAP에서 사원 정보를 조회하고 Salesforce/PostgreSQL에 동기화합니다.',
    icon: Database,
    previewImage: '/preview/erp-sap.png',
    previewUrl: '/legacy/erp-sap/',
    workflow: {
      tool: 'Legacy ERP',
      imageUrl: '/workflow/n8n-wf-legacy-erp-sap.png',
      linkUrl: 'http://192.168.10.159:5678/workflow/CFcXVpFhLHO06q0j',
      desc: 'SAP HR 신규 입사자 정보를 Salesforce 및 로컬 DB에 자동 동기화합니다.'
    }
  },
  {
    id: 'legacy-gw',
    title: 'G/W (그룹웨어)',
    desc: '업무 협조 요청 문서를 작성하고 승인합니다.',
    icon: Server,
    previewImage: '/preview/approval.png',
    previewUrl: '/legacy/approval/',
    workflow: {
      tool: 'Legacy G/W',
      imageUrl: '/workflow/n8n-wf-legacy-approval.png',
      linkUrl: 'http://192.168.10.159:5678/workflow/1FE7VJllRxSLkG5z',
      desc: '업무 협조 요청 문서를 작성하고 승인합니다.'
    }
  }
];
