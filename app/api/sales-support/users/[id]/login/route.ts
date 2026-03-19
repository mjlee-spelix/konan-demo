import { NextResponse } from 'next/server';
import { callN8nBackend } from '@/lib/n8nBackend';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await callN8nBackend({
      resource: 'users',
      action: 'touchLogin',
      params: { id },
    });
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[users:id:login] error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to update login info' }, { status: 500 });
  }
}
