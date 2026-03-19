import { Cpu, ShieldCheck, BarChart3, Briefcase, Globe, Database } from 'lucide-react';
import type { DemoItem } from '@/types';

export const AGENT_LIST: DemoItem[] = [
  {
    id: 'sales-support',
    title: '영업 지원 에이전트',
    desc: '키워드 기반으로 고객사를 발굴하고 콜드메일 초안을 맞춤형으로 작성합니다.',
    icon: Briefcase,
    previewImage: '/preview/sales-support.png',
    previewUrl: '/agents/sales-support/',
    workflow: {
      tool: '',
      imageUrl: '/workflow/n8n-wf-sales-support1.png',
      imageUrls: [
        '/workflow/n8n-wf-sales-support1.png',
        '/workflow/n8n-wf-sales-support2.png',
        '/workflow/n8n-wf-sales-support3.png',
        '/workflow/n8n-wf-sales-support4.png'
      ],
      linkUrl: 'https://dify.ai/',
      linkUrls: [
        'http://192.168.10.159:5678/workflow/tuy0ikzgQWe5kRErGbdaR',
        'http://192.168.10.159:5678/workflow/1hLl1AIOQcMCBNfWnyjv9',
        'http://192.168.10.159:5678/workflow/jeVPklHFAZPVfc2MwyPzQ',
        'http://192.168.10.159:5678/workflow/sxqc8-Ll-Py0D8tOR4ViD'
      ],
      desc: '키워드에 맞는 고객사를 검색 및 분석하고 이를 기반으로 콜드메일 초안을 작성합니다.'
    }
  },
  {
    id: 'sales-analysis',
    title: '매출 분석 에이전트',
    desc: '사내 매출 데이터를 실시간으로 조회 및 분석하여 구글 시트로 저장합니다.',
    icon: BarChart3,
    previewImage: '/preview/sales-analysis.png',
    previewUrl: '/agents/sales-analysis/',
    workflow: {
      tool: '',
      imageUrl: '/workflow/n8n-wf-sales-metrics.png',
      linkUrl: 'http://192.168.10.159:5678/workflow/xOkE6aFemNpEXpBa',
      desc: 'NL2SQL을 기반으로 DB를 조회하고, 서브 워크플로우 create_sheet로 구글 시트를 생성합니다.'
    }
  },
  {
    id: 'market-monitor',
    title: '시장 모니터링 에이전트',
    desc: '원하는 키워드의 기사를 검색하고 레포트를 작성하여 전송합니다.',
    icon: Globe,
    previewImage: '/preview/market-monitor.png',
    previewUrl: '/agents/market-monitor/',
    workflow: {
      tool: '',
      imageUrl: '/workflow/n8n-wf-market-monitor1.png',
      imageUrls: [
        '/workflow/n8n-wf-market-monitor1.png',
        '/workflow/n8n-wf-market-monitor2.png',
        '/workflow/n8n-wf-market-monitor3.png'
      ],
      linkUrl: 'http://192.168.10.159:5678/workflow/mpWC3GroxzlY0Kzd',
      desc: '시장 조사 및 레포트 생성을 자동화합니다.'
    }
  },
  {
    id: 'ops-support',
    title: '운영 지원 에이전트',
    desc: '사내 규정을 검색하여 메일을 전송하거나 문서를 생성합니다.',
    icon: Cpu,
    previewImage: '/preview/ops-support.png',
    previewUrl: '/agents/ops-support/',
    workflow: {
      tool: '',
      imageUrl: '/workflow/n8n-wf-ops-support1.png',
      imageUrls: [
        '/workflow/n8n-wf-ops-support1.png',
        '/workflow/n8n-wf-ops-support2.png',
        '/workflow/n8n-wf-ops-support3.png',
        '/workflow/n8n-wf-ops-support4.png'
      ],
      linkUrl: 'http://192.168.10.159:5678/workflow/RWxJfQttk7fMq2WumjQlM',
      desc: '사내 규정을 RAG 파이프라인으로 연결하여 실시간 질의응답을 제공합니다.'
    }
  },
  {
    id: 'compliance',
    title: 'AI 컴플라이언스 진단 에이전트',
    desc: 'AI 기본법을 기반으로 AI 시스템의 컴플라이언스 리스크를 사전 진단합니다.',
    icon: ShieldCheck,
    previewImage: '/preview/ai-compliance.png',
    previewUrl: '/agents/compliance/',
    workflow: {
      tool: '',
      imageUrl: '/workflow/n8n-wf-ai-compliance.png',
      linkUrl: 'http://192.168.10.159:5678/workflow/mJTBm_bLFP9ifQ3lkybqd',
      desc: 'AI 기본법을 RAG 파이프라인으로 연결하여 실시간 질의응답을 제공합니다.'
    }
  },
  {
    id: 'data-query',
    title: '데이터 조회 에이전트',
    desc: '자연어 질의를 SQL로 변환하여 사내 DB 정보를 조회합니다.',
    icon: Database,
    previewImage: '/preview/data-query.png',
    previewUrl: '/agents/data-query/',
    workflow: {
      tool: '',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200',
      linkUrl: 'http://192.168.10.159/app/44baecf6-edc6-4184-a5a1-a9d132f6d308/workflow',
      desc: '사용자의 자연어 질문(Text-to-SQL)을 분석해 쿼리를 실행하고 결과를 반환하는 로직입니다.'
    }
  }
];
