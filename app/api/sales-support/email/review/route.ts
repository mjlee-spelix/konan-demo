import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { resumeUrl, approval, comment } = await request.json();

    if (!resumeUrl) {
      return NextResponse.json({ error: 'resumeUrl is required' }, { status: 400 });
    }

    // resumeUrl이 https로 올 수 있으므로 http로 변환 (n8n이 http로 동작)
    const url = resumeUrl.replace(/^https:/, 'http:');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approval, comment }),
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text || 'OK' };
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('[email/review] proxy error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
