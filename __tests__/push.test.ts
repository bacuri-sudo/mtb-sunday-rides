import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';

import {
  buildRideChangePayload,
  buildSaturdayReminderPayload,
  getSaoPauloDateString,
  validateEndpoint,
  validateSubscribeBody,
} from '../api/_lib/push.ts';
import { verifySanitySignature } from '../api/_lib/sanityWebhook.ts';

function signSanityBody(rawBody: string, secret: string, timestampMs: number): string {
  const digest = createHmac('sha256', secret)
    .update(`${timestampMs}.${rawBody}`)
    .digest('base64url');
  return `t=${timestampMs},v1=${digest}`;
}

test('verifySanitySignature accepts valid signature and rejects invalid or expired ones', () => {
  const secret = 'test-webhook-secret';
  const rawBody = JSON.stringify({ _id: 'ride-1', status: 'cancelled' });
  const nowMs = 1_700_000_000_000;
  const header = signSanityBody(rawBody, secret, nowMs);

  assert.equal(verifySanitySignature(rawBody, header, secret, nowMs + 1000), true);
  assert.equal(verifySanitySignature(`${rawBody} `, header, secret, nowMs + 1000), false);
  assert.equal(verifySanitySignature(rawBody, header, 'wrong-secret', nowMs + 1000), false);
  assert.equal(verifySanitySignature(rawBody, header, secret, nowMs + 6 * 60 * 1000), false);
  assert.equal(verifySanitySignature(rawBody, null, secret, nowMs), false);
  assert.equal(verifySanitySignature(rawBody, 'malformed', secret, nowMs), false);
});

test('validateSubscribeBody enforces HTTPS endpoint and required keys', () => {
  const valid = validateSubscribeBody({
    subscription: {
      endpoint: 'https://fcm.googleapis.com/fcm/send/abc123',
      keys: { p256dh: 'key-p256dh', auth: 'key-auth' },
    },
    lang: 'en',
  });
  assert.ok(valid);
  assert.equal(valid.lang, 'en');
  assert.equal(valid.subscription.endpoint, 'https://fcm.googleapis.com/fcm/send/abc123');

  const defaultsPt = validateSubscribeBody({
    subscription: {
      endpoint: 'https://web.push.apple.com/xyz',
      keys: { p256dh: 'k1', auth: 'k2' },
    },
    lang: 'fr',
  });
  assert.equal(defaultsPt?.lang, 'pt');

  assert.equal(validateEndpoint('http://insecure.example.com/push'), null);
  assert.equal(validateEndpoint('javascript:alert(1)'), null);
  assert.equal(
    validateSubscribeBody({
      subscription: { endpoint: 'https://web.push.apple.com/xyz', keys: { p256dh: '' } },
    }),
    null
  );
});

test('buildRideChangePayload formats cancelled and updated rides in PT and EN', () => {
  const cancelledPt = buildRideChangePayload(
    {
      _id: 'r1',
      date: '2026-12-13',
      status: 'cancelled',
      trailName: 'Vale do Cerrado',
      trailSlug: 'vale-do-cerrado',
      notes: 'Chuva forte na região.',
    },
    'pt'
  );
  assert.equal(cancelledPt.title, 'Pedalada cancelada');
  assert.equal(cancelledPt.url, '/');
  assert.match(cancelledPt.body, /Vale do Cerrado/);
  assert.match(cancelledPt.body, /Chuva forte/);

  const updatedEn = buildRideChangePayload(
    {
      _id: 'r2',
      date: '2026-12-13',
      status: 'scheduled',
      trailName: 'Vale do Cerrado',
      trailSlug: 'vale-do-cerrado',
      startTime: '07:00',
    },
    'en'
  );
  assert.equal(updatedEn.title, 'Ride updated');
  assert.equal(updatedEn.url, '/trail/vale-do-cerrado');
  assert.match(updatedEn.body, /07:00/);
});

test('buildSaturdayReminderPayload handles single and multiple Sunday rides', () => {
  const singlePt = buildSaturdayReminderPayload(
    [
      {
        _id: 'r1',
        date: '2026-12-13',
        trailName: 'Trilha do Morro',
        trailSlug: 'trilha-do-morro',
        startTime: '07:30',
        meetingPoint: 'Posto Shell',
      },
    ],
    'pt'
  );
  assert.equal(singlePt.title, 'Pedalada amanhã: Trilha do Morro');
  assert.equal(singlePt.body, 'Saída às 07:30 · Posto Shell');
  assert.equal(singlePt.url, '/trail/trilha-do-morro');

  const multiEn = buildSaturdayReminderPayload(
    [
      { _id: 'r1', date: '2026-12-13', trailName: 'Alpha', trailSlug: 'alpha' },
      { _id: 'r2', date: '2026-12-13', trailName: 'Beta', trailSlug: 'beta' },
    ],
    'en'
  );
  assert.equal(multiEn.title, 'Rides tomorrow (2 trails)');
  assert.match(multiEn.body, /Alpha, Beta/);
  assert.equal(multiEn.url, '/');
});

test('getSaoPauloDateString respects America/Sao_Paulo across UTC midnight', () => {
  // Saturday 2026-12-12 22:00 BRT == Sunday 2026-12-13 01:00 UTC
  const satNightBrt = new Date('2026-12-13T01:00:00Z');
  assert.equal(getSaoPauloDateString(0, satNightBrt), '2026-12-12');
  assert.equal(getSaoPauloDateString(1, satNightBrt), '2026-12-13');
});
