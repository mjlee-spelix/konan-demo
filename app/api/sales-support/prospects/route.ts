import { NextRequest, NextResponse } from 'next/server';
import http from 'http';

const N8N_URL = process.env.N8N_WEBHOOK_URL || 'http://192.168.10.159:5678';

export const maxDuration = 3600;

/**
 * Node.js http 모듈로 직접 요청 (undici의 headersTimeout 5분 제한 우회)
 * n8n 워크플로우는 20건 기준 30분+ 소요되므로 fetch() 사용 불가
 */
function requestN8n(body: any): Promise<{ status: number; data: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(`${N8N_URL}/webhook/prospect-discovery`);
    const postData = JSON.stringify(body);

    const req = http.request(
      {
        hostname: url.hostname,
        port: Number(url.port) || 80,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
        timeout: 3600 * 1000, // 1시간 소켓 타임아웃
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => (rawData += chunk));
        res.on('end', () => {
          try {
            const data = JSON.parse(rawData);
            resolve({ status: res.statusCode || 200, data });
          } catch {
            resolve({ status: res.statusCode || 200, data: rawData });
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('n8n 요청 타임아웃 (1시간 초과)'));
    });

    req.write(postData);
    req.end();
  });
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    console.log(`[prospects] 검색 시작: segment=${body.segment}, location=${body.location}, count=${body.count}`);

    const { status, data } = await requestN8n(body);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    if (status >= 400) {
      console.error(`[prospects] n8n 에러 (${elapsed}s): status=${status}`);
      return NextResponse.json(
        { error: `n8n error: ${status}` },
        { status }
      );
    }

    const count = Array.isArray(data) ? data.length : data.prospects?.length ?? '?';
    console.log(`[prospects] 검색 완료 (${elapsed}s): ${count}건 반환`);
    return NextResponse.json(data);
  } catch (error: any) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.error(`[prospects] 에러 (${elapsed}s):`, {
      name: error?.name,
      message: error?.message,
      code: error?.code,
    });

    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
