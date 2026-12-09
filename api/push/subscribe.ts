import {
  deleteSubscription,
  saveSubscription,
  validateEndpoint,
  validateSubscribeBody,
} from '../_lib/push';

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const validated = validateSubscribeBody(body);
  if (!validated) {
    return Response.json({ error: 'Invalid push subscription' }, { status: 400 });
  }

  try {
    await saveSubscription(validated.subscription, validated.lang);
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Failed to save push subscription', err);
    return Response.json({ error: 'Failed to save subscription' }, { status: 500 });
  }
}

export async function DELETE(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const endpoint =
    body && typeof body === 'object'
      ? validateEndpoint((body as Record<string, unknown>).endpoint)
      : null;

  if (!endpoint) {
    return Response.json({ error: 'Invalid endpoint' }, { status: 400 });
  }

  try {
    await deleteSubscription(endpoint);
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Failed to delete push subscription', err);
    return Response.json({ error: 'Failed to delete subscription' }, { status: 500 });
  }
}
