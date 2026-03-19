import { NextRequest, NextResponse } from 'next/server';
import { callN8nBackend } from '@/lib/n8nBackend';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await callN8nBackend({
      resource: 'sessions',
      action: 'get',
      params: { id },
      data: { sessionId: id },
    });
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[sessions:id:get] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to load session' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const data = await callN8nBackend({
      resource: 'sessions',
      action: 'update',
      params: { id },
      data: body,
    });
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[sessions:id:put] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to update session' }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await callN8nBackend({
      resource: 'sessions',
      action: 'delete',
      params: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[sessions:id:delete] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to delete session' }, { status: 500 });
  }
}
