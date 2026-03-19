import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { message, conversationId, user } = await request.json();

  const apiUrl = process.env.DIFY_API_URL;
  const apiKey = process.env.DIFY_API_KEY;

  if (!apiUrl || !apiKey) {
    return NextResponse.json(
      { error: 'DIFY_API_URL 또는 DIFY_API_KEY 환경 변수가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        inputs: {},
        query: message,
        response_mode: 'blocking',
        conversation_id: conversationId || '',
        user: user || 'default-user',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Dify 응답 오류: ${response.status} ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('Dify 원본 응답:', JSON.stringify(data, null, 2));

    // answer가 객체인 경우 (예: {think, chat_response}) 처리
    let reply: string;
    if (typeof data.answer === 'string') {
      reply = data.answer;
    } else if (typeof data.answer === 'object' && data.answer !== null) {
      reply = data.answer.chat_response ?? data.answer.text ?? JSON.stringify(data.answer);
    } else {
      reply = String(data.answer ?? '');
    }

    return NextResponse.json({
      reply,
      conversationId: data.conversation_id,
    });
  } catch (error) {
    console.error('Dify API 호출 오류:', error);
    return NextResponse.json(
      { error: 'Dify 서버에 연결할 수 없습니다.' },
      { status: 502 }
    );
  }
}
