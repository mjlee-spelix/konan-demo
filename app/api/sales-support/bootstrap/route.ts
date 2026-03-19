import { NextResponse } from 'next/server';
import { callN8nBackend } from '@/lib/n8nBackend';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // bootstrap 단일 쿼리 대신, 개별 리소스를 병렬 호출
    const [users, systemConfig, savedSessions] = await Promise.all([
      callN8nBackend({ resource: 'users', action: 'list' }).catch((e) => {
        console.warn('[bootstrap] users 로드 실패:', e?.message);
        return [];
      }),
      callN8nBackend({ resource: 'systemConfig', action: 'get' }).catch((e) => {
        console.warn('[bootstrap] config 로드 실패:', e?.message);
        return { defaultSegment: '', defaultLocation: '' };
      }),
      callN8nBackend({ resource: 'sessions', action: 'list' }).catch((e) => {
        console.warn('[bootstrap] sessions 로드 실패:', e?.message);
        return [];
      }),
    ]);

    const data = {
      users: Array.isArray(users) ? users : [],
      systemConfig,
      savedSessions: Array.isArray(savedSessions) ? savedSessions : [],
    };

    console.log('[bootstrap] loaded:', JSON.stringify({
      users: data.users.length,
      sessions: data.savedSessions.length,
    }));

    return NextResponse.json(data);
  } catch (error) {
    console.error('[bootstrap] error:', error);
    return NextResponse.json({ error: 'Failed to load bootstrap data' }, { status: 500 });
  }
}
