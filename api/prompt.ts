import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return res.status(200).json({ ok: false });
  }

  const rawSource = req.query?.source;
  const source = (Array.isArray(rawSource) ? rawSource[0] : rawSource)?.trim() || 'pos-video';

  try {
    const url = `${webhookUrl}?source=${encodeURIComponent(source)}`;
    const response = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!response.ok) {
      return res.status(200).json({ ok: false });
    }
    const data = (await response.json().catch(() => ({ ok: false }))) as {
      ok?: boolean;
      prompt?: unknown;
    };
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json(data);
  } catch {
    return res.status(200).json({ ok: false });
  }
}
