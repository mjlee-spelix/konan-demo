import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { message, sessionId } = await request.json();

  const webhookUrl = process.env.N8N_SALES_ANALYSIS_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { error: 'N8N_SALES_ANALYSIS_URL 환경 변수가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendMessage',
        sessionId,
        chatInput: message,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `n8n 응답 오류: ${response.status} ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('sales-analysis n8n 응답:', JSON.stringify(data, null, 2));

    const reply = data.output || data.text || JSON.stringify(data);

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('sales-analysis API 호출 오류:', error);
    return NextResponse.json(
      { error: `n8n 오류: ${error instanceof Error ? error.message : String(error)}` },
      { status: 502 }
    );
  }
}
