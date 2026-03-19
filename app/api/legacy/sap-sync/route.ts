import { NextRequest, NextResponse } from 'next/server';

const N8N_LEGACY_ERP_SAP_URL = process.env.N8N_LEGACY_ERP_SAP_URL || 'http://192.168.10.159:5678/webhook/legacy_erp_sap';

const ERROR_MESSAGES: Record<number, string> = {
  400: '잘못된 요청입니다. 이메일 주소를 확인해주세요.',
  401: '인증에 실패했습니다. 관리자에게 문의하세요.',
  403: '권한이 없습니다. 관리자에게 문의하세요.',
  404: 'n8n 워크플로우를 찾을 수 없습니다. Webhook 경로를 확인하세요.',
  500: 'n8n 서버 오류가 발생했습니다. 잠시 후 다시 시도하세요.',
  502: 'n8n 서버에 연결할 수 없습니다. 관리자에게 문의하세요.',
  503: 'n8n 서버가 일시적으로 사용 불가능합니다. 잠시 후 다시 시도하세요.',
};

function getUserFriendlyError(status: number, defaultMessage: string): string {
  return ERROR_MESSAGES[status] || defaultMessage;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email_address } = body;

    if (!email_address) {
      return NextResponse.json(
        {
          status: 'failure',
          error: '이메일 주소는 필수 입력 항목입니다.',
          message: '이메일 주소를 입력해주세요.'
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email_address)) {
      return NextResponse.json(
        {
          status: 'failure',
          error: '유효하지 않은 이메일 형식입니다.',
          message: '올바른 이메일 주소를 입력해주세요.'
        },
        { status: 400 }
      );
    }

    console.log(`[SAP Sync Proxy] Calling n8n webhook: ${N8N_LEGACY_ERP_SAP_URL}`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(N8N_LEGACY_ERP_SAP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_address }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorMessage = getUserFriendlyError(
          response.status,
          `n8n webhook 오류 (${response.status})`
        );

        console.error(`[SAP Sync Proxy] n8n webhook failed: ${response.status} ${response.statusText}`);

        let n8nError = null;
        try {
          const errorData = await response.json();
          n8nError = errorData.error || errorData.message;
        } catch {
          // Ignore JSON parse error
        }

        return NextResponse.json(
          {
            status: 'failure',
            error: errorMessage,
            message: n8nError || errorMessage,
            details: `HTTP ${response.status}: ${response.statusText}`
          },
          { status: response.status }
        );
      }

      const data = await response.json();
      console.log('[SAP Sync Proxy] n8n webhook success');

      return NextResponse.json(data);
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.error('[SAP Sync Proxy] Request timeout');
        return NextResponse.json(
          {
            status: 'failure',
            error: '요청 시간이 초과되었습니다.',
            message: 'n8n 서버 응답이 30초를 초과했습니다. 잠시 후 다시 시도하세요.'
          },
          { status: 504 }
        );
      }

      throw fetchError;
    }
  } catch (error) {
    console.error('[SAP Sync Proxy] Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

    return NextResponse.json(
      {
        status: 'failure',
        error: '서버 오류가 발생했습니다.',
        message: errorMessage,
      },
      { status: 500 }
    );
  }
}
