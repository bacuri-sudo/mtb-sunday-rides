import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2025-05-25',
  token: process.env.SANITY_AUTH_TOKEN,
  useCdn: false,
});

const today = new Date().toISOString().slice(0, 10);

const pastRides = await client.fetch(
  '*[_type == "ride" && date < $today && status == "scheduled"]{_id, date, trail-> {name}}',
  { today },
);

if (pastRides.length === 0) {
  console.log('No past rides to clean up.');
  process.exit(0);
}

console.log(`Found ${pastRides.length} past ride(s) to delete:`);
for (const ride of pastRides) {
  console.log(`  - ${ride.trail?.name ?? ride._id} (date: ${ride.date})`);
}

const transaction = client.transaction();
for (const ride of pastRides) {
  transaction.delete(ride._id);
}
await transaction.commit();

console.log(`Deleted ${pastRides.length} past ride(s).`);
