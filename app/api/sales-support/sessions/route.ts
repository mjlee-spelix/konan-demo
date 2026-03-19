import { NextRequest, NextResponse } from 'next/server';
import { callN8nBackend } from '@/lib/n8nBackend';

export async function GET() {
  try {
    const data = await callN8nBackend({
      resource: 'sessions',
      action: 'list',
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('[sessions:get] error:', error);
    return NextResponse.json({ error: 'Failed to load sessions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await callN8nBackend({
      resource: 'sessions',
      action: 'create',
      data: body,
    });
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('[sessions:post] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to create session' }, { status: 500 });
  }
}
