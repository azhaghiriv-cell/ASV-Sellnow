import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'asv-mobiles-dev-jwt-secret';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signJwt(payload, expiresInMs = 7 * 24 * 60 * 60 * 1000) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Date.now();
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: Math.floor(now / 1000),
      exp: Math.floor((now + expiresInMs) / 1000),
    })
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${signature}`;
}

export function verifyJwt(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const payload = JSON.parse(base64UrlDecode(body));
    if (!payload.exp || Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function extractBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

export function requireUserAuth(req, res, next) {
  const token = extractBearerToken(req) || req.body?.otpToken || '';
  const payload = verifyJwt(token);
  if (!payload || payload.role !== 'user' || !payload.phone) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  req.user = payload;
  next();
}

export function requireAdminAuth(req, res, next) {
  const token = extractBearerToken(req);
  const payload = verifyJwt(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  req.admin = payload;
  next();
}

export function verifyAdminCredentials(username, password) {
  return String(username || '').trim() === ADMIN_USERNAME && String(password || '') === ADMIN_PASSWORD;
}

export async function sendSmsOtp(phone, otp) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (sid && authToken && from) {
    const body = new URLSearchParams({
      To: `+91${phone}`,
      From: from,
      Body: `Your ASV Mobiles verification OTP is ${otp}. Valid for 5 minutes.`,
    });
    const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`SMS delivery failed: ${errText}`);
    }
    return { smsSent: true };
  }

  return { smsSent: false, generatedOtp: otp };
}
