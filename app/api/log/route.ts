import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const LOG_DIR = path.join(process.cwd(), 'logs');

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

export async function OPTIONS() {
  return NextResponse.json({}, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { level, message, timestamp, data } = body;

    const today = new Date().toISOString().split('T')[0];
    const logFile = path.join(LOG_DIR, `${today}.log`);

    const logEntry = {
      timestamp: timestamp || new Date().toISOString(),
      level: level || 'info',
      message,
      data: data || undefined,
    };

    const logLine = JSON.stringify(logEntry) + '\n';
    fs.appendFileSync(logFile, logLine, 'utf8');

    console.log(`[${logEntry.level.toUpperCase()}]`, logEntry.message, logEntry.data || '');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Logging error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to log' },
      { status: 500 }
    );
  }
}
