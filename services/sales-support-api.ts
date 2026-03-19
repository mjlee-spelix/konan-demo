import { Prospect, ProspectStatus, SavedSession, SystemConfig, User, UserRole } from '@/types/sales-support';

// 진행 중인 검색의 AbortController (외부에서 참조 가능하도록 export)
let currentSearchController: AbortController | null = null;

export const cancelSearch = () => {
  if (currentSearchController) {
    currentSearchController.abort();
    currentSearchController = null;
  }
};

export const isSearchActive = () => currentSearchController !== null;

export const findAluminumProspects = async (segment: string, location: string, count: number): Promise<Prospect[]> => {
  // 이전 검색이 있으면 취소
  cancelSearch();

  // 1시간 타임아웃
  currentSearchController = new AbortController();
  const timeout = setTimeout(() => currentSearchController?.abort(), 3600 * 1000);

  try {
    const response = await fetch('/api/sales-support/prospects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ segment, location, count }),
      signal: currentSearchController.signal,
    });

    clearTimeout(timeout);
    currentSearchController = null;

    if (!response.ok) {
      throw new Error(`Pipeline error: ${response.status} ${response.statusText}`);
    }

    const results = await response.json();

    // 디버그 정보 로그 (Agent 출력 필드 확인용)
    if (results._debug) {
      console.warn('[findAluminumProspects] Agent 파싱 실패 디버그:', JSON.stringify(results._debug, null, 2));
    }

    const prospects = Array.isArray(results) ? results : (results.prospects || []);

    return prospects.map((p: any, index: number) => ({
      ...p,
      id: p.id || `prospect-${Date.now()}-${index}`,
      status: p.status || ProspectStatus.NEW,
      createdAt: p.createdAt || new Date().toISOString(),
      sources: p.sources || []
    }));
  } catch (error: any) {
    clearTimeout(timeout);
    currentSearchController = null;
    if (error?.name === 'AbortError') {
      throw new Error('검색이 취소되었거나 타임아웃되었습니다.');
    }
    throw error;
  }
};

export const generateSalesEmail = async (prospect: Prospect, direction: string, currentDraft?: { subject: string; body: string }): Promise<{ subject: string; body: string; resumeUrl?: string }> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 600 * 1000); // 10분

  try {
    const response = await fetch('/api/sales-support/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prospect, type: 'email', direction, currentDraft }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Generation error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  } catch (error: any) {
    clearTimeout(timeout);
    if (error?.name === 'AbortError') {
      throw new Error('영업자료 생성 타임아웃');
    }
    throw error;
  }
};

export const loadBootstrap = async (): Promise<{
  users: User[];
  systemConfig: SystemConfig;
  savedSessions: SavedSession[];
}> => {
  const response = await fetch('/api/sales-support/bootstrap');
  if (!response.ok) {
    throw new Error('초기 데이터 로드 실패');
  }
  const data = await response.json();
  return {
    users: Array.isArray(data?.users) ? data.users.filter((u: any) => u && u.name) : [],
    systemConfig: data?.systemConfig || { defaultSegment: '자동차 부품 (EV 배터리 케이스 등)', defaultLocation: '대한민국, 유럽, 북미' },
    savedSessions: Array.isArray(data?.savedSessions) ? data.savedSessions : [],
  };
};

export const createUser = async (name: string, role: UserRole): Promise<User> => {
  const response = await fetch('/api/sales-support/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, role }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '사용자 생성 실패');
  }
  if (!data || !data.name) {
    throw new Error('서버에서 올바른 사용자 데이터를 반환하지 않았습니다.');
  }
  return data;
};

export const touchUserLogin = async (userId: string): Promise<User> => {
  const response = await fetch(`/api/sales-support/users/${userId}/login`, { method: 'POST' });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '로그인 정보 업데이트 실패');
  }
  return data;
};

export const updateUserApi = async (user: User): Promise<User> => {
  const response = await fetch(`/api/sales-support/users/${user.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '사용자 업데이트 실패');
  }
  return data;
};

export const deleteUserApi = async (userId: string): Promise<void> => {
  const response = await fetch(`/api/sales-support/users/${userId}`, { method: 'DELETE' });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.error || '사용자 삭제 실패');
  }
};

export const updateSystemConfigApi = async (config: SystemConfig): Promise<SystemConfig> => {
  const response = await fetch('/api/sales-support/system-config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '시스템 설정 업데이트 실패');
  }
  return data;
};

export const createSessionApi = async (session: SavedSession): Promise<SavedSession> => {
  const response = await fetch('/api/sales-support/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '세션 저장 실패');
  }
  return data;
};

export const updateSessionApi = async (sessionId: string, prospects: Prospect[]): Promise<SavedSession> => {
  const response = await fetch(`/api/sales-support/sessions/${sessionId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prospects }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '세션 업데이트 실패');
  }
  return data;
};

export const deleteSessionApi = async (sessionId: string): Promise<void> => {
  const response = await fetch(`/api/sales-support/sessions/${sessionId}`, { method: 'DELETE' });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.error || '세션 삭제 실패');
  }
};

export const reviewEmailDraft = async (
  resumeUrl: string,
  approval: string,
  comment?: string
): Promise<{ subject?: string; body?: string; status?: string; message?: string }> => {
  const response = await fetch('/api/sales-support/email/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeUrl, approval, comment }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '초안 리뷰 요청 실패');
  }
  return data;
};

export const sendSalesEmail = async (payload: {
  to: string;
  subject: string;
  body: string;
  userId?: string;
  sessionId?: string;
  prospectId?: string;
}) => {
  const response = await fetch('/api/sales-support/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || '이메일 전송 실패');
  }
  return data;
};
