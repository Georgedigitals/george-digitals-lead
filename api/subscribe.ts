import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  body?: Record<string, unknown> | string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: Record<string, unknown> = {};
  try {
    if (typeof req.body === 'string') {
      body = JSON.parse(req.body) as Record<string, unknown>;
    } else if (req.body && typeof req.body === 'object') {
      body = req.body;
    }
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Honeypot anti-spam check: silently accept bots without writing to Google Sheets
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true, emailed: false });
  }

  const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const role = body.role === 'client' ? 'Business Owner (Client)' : 'Learning AI App Building (Student)';
  const source =
    typeof body.source === 'string' && body.source.trim().length > 0
      ? body.source.trim().slice(0, 64)
      : 'pos-youtube-video';

  if (firstName.length < 1 || firstName.length > 80) {
    return res.status(400).json({ error: 'Please enter your first name.' });
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return res.status(500).json({
      error: 'GOOGLE_SHEETS_WEBHOOK_URL is not configured on Vercel yet.',
    });
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        firstName,
        email,
        role,
        source,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      return res.status(502).json({
        error: 'Could not save your email right now. Please try again in a moment.',
      });
    }

    const result = (await response.json().catch(() => ({ ok: true }))) as {
      ok?: boolean;
      emailed?: boolean;
    };

    return res.status(200).json({
      ok: true,
      emailed: Boolean(result.emailed),
    });
  } catch {
    return res.status(502).json({
      error: 'Network error while saving your request. Please try again.',
    });
  }
}
