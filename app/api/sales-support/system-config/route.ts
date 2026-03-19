import { NextRequest, NextResponse } from 'next/server';
import { callN8nBackend } from '@/lib/n8nBackend';

export async function GET() {
  try {
    const data = await callN8nBackend({
      resource: 'systemConfig',
      action: 'get',
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('[system-config:get] error:', error);
    return NextResponse.json({ error: 'Failed to load system config' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await callN8nBackend({
      resource: 'systemConfig',
      action: 'update',
      data: body,
    });
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[system-config:put] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to update system config' }, { status: 500 });
  }
}
