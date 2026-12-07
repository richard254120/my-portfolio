/**
 * POST /api/contact
 *
 * Receives the portfolio contact form and pushes it to the owner's WhatsApp.
 *
 * Configure ONE provider in the Vercel project's environment variables:
 *
 *   CallMeBot (free, no account — message the bot on WhatsApp to get a key)
 *     WHATSAPP_PHONE=254796740883
 *     CALLMEBOT_APIKEY=123456
 *
 *   Twilio WhatsApp (official API; the receiving phone must join the sandbox)
 *     WHATSAPP_TO=254796740883
 *     TWILIO_ACCOUNT_SID=AC...
 *     TWILIO_AUTH_TOKEN=...
 *     TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
 *
 * With no provider configured the route answers 501 not_configured, and the
 * page falls back to opening WhatsApp with the message pre-filled.
 */

const LIMITS = { name: 80, email: 120, message: 2500 };
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 5 };
const hits = new Map();

function digits(value) {
  return String(value || '').replace(/[^\d]/g, '');
}

function takeBody(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_LIMIT.windowMs) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (hits.size > 5000) hits.clear();
  return entry.count > RATE_LIMIT.max;
}

function buildText({ name, email, message }) {
  return [
    '📬 New message from your portfolio',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    message,
  ].join('\n');
}

async function sendWithCallMeBot(text) {
  const phone = digits(process.env.WHATSAPP_PHONE);
  const url =
    'https://api.callmebot.com/whatsapp.php' +
    `?phone=${encodeURIComponent('+' + phone)}` +
    `&text=${encodeURIComponent(text)}` +
    `&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}`;

  const res = await fetch(url, { method: 'GET' });
  const reply = await res.text();

  if (!res.ok || /error|invalid/i.test(reply)) {
    throw new Error(`CallMeBot rejected the message: ${reply.slice(0, 160)}`);
  }
}

async function sendWithTwilio(text) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  const to = 'whatsapp:+' + digits(process.env.WHATSAPP_TO || process.env.WHATSAPP_PHONE);

  const payload = new URLSearchParams({ To: to, From: from, Body: text });
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload,
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Twilio rejected the message: ${detail.slice(0, 160)}`);
  }
}

function pickSender() {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM) {
    return sendWithTwilio;
  }
  if (process.env.CALLMEBOT_APIKEY && process.env.WHATSAPP_PHONE) {
    return sendWithCallMeBot;
  }
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const send = pickSender();
  if (!send) {
    return res.status(501).json({ ok: false, error: 'not_configured' });
  }

  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'too_many_requests' });
  }

  const body = takeBody(req);
  const name = String(body.name || '').trim().slice(0, LIMITS.name);
  const email = String(body.email || '').trim().slice(0, LIMITS.email);
  const message = String(body.message || '').trim().slice(0, LIMITS.message);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !message || !emailOk) {
    return res.status(400).json({ ok: false, error: 'invalid_input' });
  }

  try {
    await send(buildText({ name, email, message }));
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('[contact] WhatsApp delivery failed:', error.message);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
}
