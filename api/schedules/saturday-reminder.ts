import { createClient } from '@sanity/client';
import { handleSchedule } from '@vercel/schedules';

import {
  broadcastPush,
  buildSaturdayReminderPayload,
  claimIdempotencyKey,
  getSaoPauloDateString,
  type RideNotificationInput,
} from '../_lib/push';

const EXECUTION_TTL_SECONDS = 60 * 60 * 24;

export const POST = handleSchedule(async metadata => {
  const claimed = await claimIdempotencyKey(
    `push:schedule:${metadata.executionId}`,
    EXECUTION_TTL_SECONDS
  );
  if (!claimed) {
    console.log('Skipping duplicate schedule execution', { executionId: metadata.executionId });
    return;
  }

  const projectId = process.env.SANITY_PROJECT_ID || process.env.EXPO_PUBLIC_SANITY_PROJECT_ID;
  const dataset =
    process.env.SANITY_DATASET || process.env.EXPO_PUBLIC_SANITY_DATASET || 'production';

  if (!projectId) {
    console.error('Missing SANITY_PROJECT_ID for saturday-reminder schedule');
    throw new Error('Missing SANITY_PROJECT_ID');
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2025-05-25',
    useCdn: false,
  });

  const tomorrow = getSaoPauloDateString(1);
  const rides = await client.fetch<RideNotificationInput[]>(
    `*[_type == "ride" && status == "scheduled" && string::split(date, "T")[0] == $tomorrow] | order(trail->name asc) {
      _id,
      date,
      status,
      notes,
      "trailName": trail->name,
      "trailSlug": trail->slug.current,
      "startTime": trail->startTime,
      "meetingPoint": trail->meetingPoint->name
    }`,
    { tomorrow }
  );

  if (rides.length === 0) {
    console.log('No scheduled rides for tomorrow', { tomorrow });
    return;
  }

  await broadcastPush(lang => buildSaturdayReminderPayload(rides, lang));
});
