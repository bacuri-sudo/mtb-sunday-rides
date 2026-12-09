import { createHash } from 'node:crypto';
import { Redis } from '@upstash/redis';
import { sendNotification, setVapidDetails } from 'web-push';

export type Lang = 'pt' | 'en';

export type ValidatedSubscription = {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export type StoredSubscription = {
  subscription: ValidatedSubscription;
  lang: Lang;
  updatedAt: string;
};

export type PushPayload = {
  title: string;
  body: string;
  url: string;
  tag: string;
};

export type RideNotificationInput = {
  _id: string;
  date?: string;
  status?: string;
  notes?: string | null;
  trailName?: string | null;
  trailSlug?: string | null;
  startTime?: string | null;
  meetingPoint?: string | null;
};

const SUBS_HASH_KEY = 'push:subs';
const SEND_BATCH_SIZE = 25;
const PUSH_TTL_SECONDS = 60 * 60 * 12;

let redisClient: Redis | null = null;
let vapidConfigured = false;

function getRedis(): Redis {
  if (!redisClient) {
    redisClient = Redis.fromEnv();
  }
  return redisClient;
}

function ensureVapid(): void {
  if (vapidConfigured) return;

  const publicKey = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) {
    throw new Error(
      'Missing VAPID configuration (EXPO_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT)'
    );
  }

  setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
}

export function subscriptionKey(endpoint: string): string {
  return createHash('sha256').update(endpoint).digest('hex');
}

export function validateEndpoint(endpoint: unknown): string | null {
  if (typeof endpoint !== 'string' || endpoint.length === 0 || endpoint.length > 2048) {
    return null;
  }
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateSubscribeBody(
  body: unknown
): { subscription: ValidatedSubscription; lang: Lang } | null {
  if (!body || typeof body !== 'object') return null;

  const { subscription, lang } = body as Record<string, unknown>;
  if (!subscription || typeof subscription !== 'object') return null;

  const sub = subscription as Record<string, unknown>;
  const endpoint = validateEndpoint(sub.endpoint);
  if (!endpoint) return null;

  const keys = sub.keys;
  if (!keys || typeof keys !== 'object') return null;
  const { p256dh, auth } = keys as Record<string, unknown>;
  if (
    typeof p256dh !== 'string' ||
    p256dh.length === 0 ||
    p256dh.length > 512 ||
    typeof auth !== 'string' ||
    auth.length === 0 ||
    auth.length > 512
  ) {
    return null;
  }

  const expirationTime =
    sub.expirationTime === null || typeof sub.expirationTime === 'number'
      ? sub.expirationTime
      : null;

  return {
    subscription: {
      endpoint,
      expirationTime,
      keys: { p256dh, auth },
    },
    lang: lang === 'en' ? 'en' : 'pt',
  };
}

export async function saveSubscription(
  subscription: ValidatedSubscription,
  lang: Lang
): Promise<void> {
  const record: StoredSubscription = {
    subscription,
    lang,
    updatedAt: new Date().toISOString(),
  };
  await getRedis().hset(SUBS_HASH_KEY, {
    [subscriptionKey(subscription.endpoint)]: JSON.stringify(record),
  });
}

export async function deleteSubscription(endpoint: string): Promise<void> {
  await getRedis().hdel(SUBS_HASH_KEY, subscriptionKey(endpoint));
}

export async function claimIdempotencyKey(key: string, ttlSeconds: number): Promise<boolean> {
  const result = await getRedis().set(key, '1', { nx: true, ex: ttlSeconds });
  return result === 'OK';
}

function parseStoredSubscription(raw: unknown): StoredSubscription | null {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object') return null;
    const validated = validateSubscribeBody(parsed);
    if (!validated) return null;
    return {
      ...validated,
      updatedAt:
        typeof (parsed as Record<string, unknown>).updatedAt === 'string'
          ? ((parsed as Record<string, unknown>).updatedAt as string)
          : '',
    };
  } catch {
    return null;
  }
}

export async function broadcastPush(
  buildPayload: (lang: Lang) => PushPayload
): Promise<{ total: number; sent: number; failed: number; pruned: number }> {
  ensureVapid();

  const redis = getRedis();
  const rawEntries = await redis.hgetall<Record<string, unknown>>(SUBS_HASH_KEY);
  if (!rawEntries) {
    return { total: 0, sent: 0, failed: 0, pruned: 0 };
  }

  const entries = Object.entries(rawEntries);
  if (entries.length === 0) {
    return { total: 0, sent: 0, failed: 0, pruned: 0 };
  }

  const payloads: Record<Lang, string> = {
    pt: JSON.stringify(buildPayload('pt')),
    en: JSON.stringify(buildPayload('en')),
  };

  let sent = 0;
  let failed = 0;
  const expiredKeys: string[] = [];

  for (let i = 0; i < entries.length; i += SEND_BATCH_SIZE) {
    const batch = entries.slice(i, i + SEND_BATCH_SIZE);
    await Promise.all(
      batch.map(async ([fieldKey, raw]) => {
        const record = parseStoredSubscription(raw);
        if (!record) {
          expiredKeys.push(fieldKey);
          return;
        }
        try {
          await sendNotification(record.subscription, payloads[record.lang], {
            TTL: PUSH_TTL_SECONDS,
          });
          sent += 1;
        } catch (err) {
          const statusCode =
            typeof err === 'object' && err !== null && 'statusCode' in err
              ? Number((err as { statusCode?: unknown }).statusCode)
              : undefined;

          if (statusCode === 404 || statusCode === 410) {
            expiredKeys.push(fieldKey);
          } else {
            failed += 1;
            console.error('Failed to send web push notification', { statusCode, err });
          }
        }
      })
    );
  }

  if (expiredKeys.length > 0) {
    await redis.hdel(SUBS_HASH_KEY, ...expiredKeys);
  }

  console.log('Push broadcast finished', {
    total: entries.length,
    sent,
    failed,
    pruned: expiredKeys.length,
  });

  return { total: entries.length, sent, failed, pruned: expiredKeys.length };
}

export function getSaoPauloDateString(offsetDays = 0, now = new Date()): string {
  const spToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  if (offsetDays === 0) return spToday;

  const [year, month, day] = spToday.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + offsetDays)).toISOString().slice(0, 10);
}

export function formatRideDateShort(isoDate: string, lang: Lang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

function trimNotes(notes?: string | null): string {
  const cleaned = (notes ?? '').trim().replace(/\s+/g, ' ');
  if (cleaned.length <= 120) return cleaned;
  return `${cleaned.slice(0, 117)}...`;
}

export function buildRideChangePayload(ride: RideNotificationInput, lang: Lang): PushPayload {
  const trailName = ride.trailName?.trim() || (lang === 'pt' ? 'Trilha' : 'Trail');
  const dateLabel = ride.date ? formatRideDateShort(ride.date, lang) : '';
  const datePart = dateLabel ? ` (${dateLabel})` : '';
  const note = trimNotes(ride.notes);

  if (ride.status === 'cancelled') {
    const base =
      lang === 'pt'
        ? `${trailName}${datePart} foi cancelada.`
        : `${trailName}${datePart} has been cancelled.`;
    return {
      title: lang === 'pt' ? 'Pedalada cancelada' : 'Ride cancelled',
      body: note ? `${base} ${note}` : base,
      url: '/',
      tag: `ride-cancelled-${ride._id}`,
    };
  }

  const parts = [`${trailName}${datePart}`];
  if (ride.startTime) parts.push(ride.startTime);
  if (note) parts.push(note);

  return {
    title: lang === 'pt' ? 'Pedalada atualizada' : 'Ride updated',
    body: parts.join(' · '),
    url: ride.trailSlug ? `/trail/${ride.trailSlug}` : '/',
    tag: `ride-updated-${ride._id}`,
  };
}

export function buildSaturdayReminderPayload(
  rides: RideNotificationInput[],
  lang: Lang
): PushPayload {
  const dateKey = rides[0]?.date?.slice(0, 10) ?? 'sunday';

  if (rides.length === 1) {
    const ride = rides[0];
    const trailName = ride.trailName?.trim() || (lang === 'pt' ? 'Trilha' : 'Trail');
    const details: string[] = [];
    if (ride.startTime) {
      details.push(lang === 'pt' ? `Saída às ${ride.startTime}` : `Starts at ${ride.startTime}`);
    }
    if (ride.meetingPoint) {
      details.push(ride.meetingPoint);
    }
    const fallbackBody =
      lang === 'pt'
        ? 'Confira os detalhes e o ponto de encontro no app.'
        : 'Check the details and trailhead in the app.';

    return {
      title: lang === 'pt' ? `Pedalada amanhã: ${trailName}` : `Ride tomorrow: ${trailName}`,
      body: details.length > 0 ? details.join(' · ') : fallbackBody,
      url: ride.trailSlug ? `/trail/${ride.trailSlug}` : '/',
      tag: `saturday-reminder-${dateKey}`,
    };
  }

  const names = rides
    .map(r => r.trailName?.trim())
    .filter((n): n is string => Boolean(n))
    .slice(0, 4);
  const trailList = names.join(', ');
  const suffix =
    lang === 'pt' ? 'Veja os detalhes no calendário.' : 'Check the schedule for details.';

  return {
    title:
      lang === 'pt'
        ? `Pedaladas amanhã (${rides.length} trilhas)`
        : `Rides tomorrow (${rides.length} trails)`,
    body: trailList ? `${trailList}. ${suffix}` : suffix,
    url: '/',
    tag: `saturday-reminder-${dateKey}`,
  };
}
