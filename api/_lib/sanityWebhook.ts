import { createHmac, timingSafeEqual } from 'node:crypto';

export const SANITY_SIGNATURE_HEADER = 'sanity-webhook-signature';
const DEFAULT_TOLERANCE_MS = 5 * 60 * 1000;

export function verifySanitySignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowMs = Date.now(),
  toleranceMs = DEFAULT_TOLERANCE_MS
): boolean {
  if (!signatureHeader || !secret) return false;

  let timestampRaw: string | undefined;
  let signature: string | undefined;

  for (const part of signatureHeader.split(',')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key === 't') timestampRaw = value;
    else if (key === 'v1') signature = value;
  }

  if (!timestampRaw || !signature) return false;

  // Sanity webhook timestamps are Unix epoch milliseconds.
  const timestampMs = Number(timestampRaw);
  if (!Number.isFinite(timestampMs) || Math.abs(nowMs - timestampMs) > toleranceMs) {
    return false;
  }

  const expected = createHmac('sha256', secret)
    .update(`${timestampRaw}.${rawBody}`)
    .digest('base64url');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;

  return timingSafeEqual(expectedBuf, actualBuf);
}
