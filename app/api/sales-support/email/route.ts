import { NextRequest, NextResponse } from 'next/server';

const N8N_URL = process.env.N8N_WEBHOOK_URL || 'http://192.168.10.159:5678';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${N8N_URL}/webhook/generate-sales-material`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `n8n error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Email generation proxy error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
