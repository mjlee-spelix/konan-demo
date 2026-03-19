import { NextRequest, NextResponse } from 'next/server';

const N8N_URL = process.env.N8N_WEBHOOK_URL || 'http://192.168.10.159:5678';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Call the dedicated email-send webhook (separate n8n workflow)
    const response = await fetch(`${N8N_URL}/webhook/email-send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const raw = await response.text();
    let parsed: any = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = { raw };
    }

    if (!response.ok) {
      throw new Error(parsed?.error || parsed?.message || 'Email send failed');
    }

    // Unwrap {success, data} envelope from email-send workflow
    const result = parsed?.data || parsed;
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[email:send] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to send email' }, { status: 500 });
  }
}
