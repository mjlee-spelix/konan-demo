const N8N_URL = process.env.N8N_WEBHOOK_URL || 'http://192.168.10.159:5678';
const N8N_BACKEND_WEBHOOK_PATH = process.env.N8N_BACKEND_WEBHOOK_PATH || '/webhook/app-backend';

export async function callN8nBackend(payload: {
  resource: string;
  action: string;
  params?: Record<string, any>;
  data?: any;
}) {
  const url = `${N8N_URL}${N8N_BACKEND_WEBHOOK_PATH}`;
  const tag = `[n8n:${payload.resource}/${payload.action}]`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  const raw = await response.text();
  console.log(`${tag} status=${response.status}, bodyLen=${raw.length}`);

  let parsed: any = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = { raw };
  }

  if (!response.ok) {
    const message = parsed?.error || parsed?.message || `n8n backend error: ${response.status}`;
    throw new Error(message);
  }

  // Unwrap n8n {success, data} envelope
  if (parsed && typeof parsed === 'object' && 'success' in parsed) {
    if (!parsed.success) {
      throw new Error(parsed.error || 'Backend operation failed');
    }
    if (parsed.data == null) {
      throw new Error('Backend returned empty data');
    }
    return parsed.data;
  }

  if (parsed == null) {
    throw new Error(`${tag} Backend returned empty response`);
  }

  return parsed;
}
