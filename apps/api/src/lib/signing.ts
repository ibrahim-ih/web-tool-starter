import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Download tokens: `<payload>.<signature>`, both base64url. The
 * payload holds the job id and the expiry; the HMAC-SHA256 signature uses SIGNING_SECRET.
 */
export interface FileClaim {
  jobId: string;
  /** Expiry, in milliseconds since the epoch. */
  exp: number;
}

const sign = (payload: string, secret: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url');

export function signFileToken(claim: FileClaim, secret: string): string {
  const payload = Buffer.from(JSON.stringify(claim)).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** The claim when the token is authentic and not expired, otherwise why it isn't. */
export function verifyFileToken(
  token: string,
  secret: string,
  now: number,
): { ok: true; claim: FileClaim } | { ok: false; reason: 'invalid' | 'expired' } {
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return { ok: false, reason: 'invalid' };
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: 'invalid' };
  }
  let claim: unknown;
  try {
    claim = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (
    !claim ||
    typeof claim !== 'object' ||
    typeof (claim as FileClaim).jobId !== 'string' ||
    typeof (claim as FileClaim).exp !== 'number'
  ) {
    return { ok: false, reason: 'invalid' };
  }
  const valid = claim as FileClaim;
  return valid.exp <= now ? { ok: false, reason: 'expired' } : { ok: true, claim: valid };
}
