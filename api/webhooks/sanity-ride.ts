import {
  broadcastPush,
  buildRideChangePayload,
  getSaoPauloDateString,
  type RideNotificationInput,
} from '../_lib/push';
import { SANITY_SIGNATURE_HEADER, verifySanitySignature } from '../_lib/sanityWebhook';

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('SANITY_WEBHOOK_SECRET is not configured');
    return Response.json({ error: 'Webhook not configured' }, { status: 500 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get(SANITY_SIGNATURE_HEADER);

  if (!verifySanitySignature(rawBody, signature, secret)) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let ride: RideNotificationInput;
  try {
    ride = JSON.parse(rawBody) as RideNotificationInput;
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!ride || typeof ride._id !== 'string' || ride._id.length === 0) {
    return Response.json({ error: 'Missing ride _id' }, { status: 400 });
  }

  if (ride._id.startsWith('drafts.')) {
    return Response.json({ skipped: 'draft' });
  }

  const today = getSaoPauloDateString(0);
  const rideDate = ride.date?.slice(0, 10);
  if (rideDate && rideDate < today) {
    return Response.json({ skipped: 'past_ride' });
  }

  try {
    const result = await broadcastPush(lang => buildRideChangePayload(ride, lang));
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error('Failed to broadcast ride change notification', err);
    return Response.json({ error: 'Broadcast failed' }, { status: 500 });
  }
}
