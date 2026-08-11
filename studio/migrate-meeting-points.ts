import { getCliClient } from 'sanity/cli';

const client = getCliClient();

type GeoPointValue = { _type: 'geopoint'; lat: number; lng: number };
type MeetingPointValue = { _type: 'reference'; _ref: string };

type TrailRow = {
  _id: string;
  meetingPointLabel?: string;
  meetingPoint?: GeoPointValue | MeetingPointValue;
};

type MeetingPointRow = {
  _id: string;
  name?: string;
  location?: GeoPointValue;
};

const coordKey = (lat: number, lng: number) => `${lat},${lng}`;

async function main() {
  const [trails, existingMeetingPoints] = await Promise.all([
    client.fetch<TrailRow[]>(
      `*[_type == "trail"] { _id, meetingPointLabel, meetingPoint }`,
      {},
      { perspective: 'drafts' }
    ),
    client.fetch<MeetingPointRow[]>(
      `*[_type == "meetingPoint"] { _id, name, location }`,
      {},
      { perspective: 'drafts' }
    ),
  ]);

  const existingByCoord = new Map<string, string>();
  for (const mp of existingMeetingPoints) {
    if (mp.location) {
      existingByCoord.set(coordKey(mp.location.lat, mp.location.lng), mp._id);
    }
  }

  const toMigrate = trails.filter(
    (t) => t.meetingPoint && t.meetingPoint._type === 'geopoint'
  );
  const alreadyLinked = trails.filter(
    (t) => t.meetingPoint && t.meetingPoint._type === 'reference'
  );

  const labelCounts = new Map<string, Map<string, number>>();
  for (const t of toMigrate) {
    const gp = t.meetingPoint as GeoPointValue;
    const key = coordKey(gp.lat, gp.lng);
    if (!labelCounts.has(key)) labelCounts.set(key, new Map());
    if (t.meetingPointLabel) {
      const counts = labelCounts.get(key)!;
      counts.set(t.meetingPointLabel, (counts.get(t.meetingPointLabel) ?? 0) + 1);
    }
  }

  const usedIds = new Set<string>();
  const coordToId = new Map<string, string>();
  const createTx = client.transaction();

  for (const [key, counts] of labelCounts) {
    if (existingByCoord.has(key)) {
      coordToId.set(key, existingByCoord.get(key)!);
      continue;
    }
    const name = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? `Meeting point ${key}`;
    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    let id = `meeting-point-${slugBase}`;
    let suffix = 2;
    while (usedIds.has(id) || existingMeetingPoints.some((m) => m._id === id)) {
      id = `meeting-point-${slugBase}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    coordToId.set(key, id);
    const [lat, lng] = key.split(',').map(Number);
    createTx.createOrReplace({
      _id: id,
      _type: 'meetingPoint',
      name,
      location: { _type: 'geopoint', lat, lng },
    });
  }

  const patchTx = client.transaction();
  let patched = 0;
  let skipped = 0;
  for (const t of toMigrate) {
    const gp = t.meetingPoint as GeoPointValue;
    const targetId = coordToId.get(coordKey(gp.lat, gp.lng));
    if (!targetId) {
      skipped += 1;
      continue;
    }
    patchTx.patch(t._id, {
      set: { meetingPoint: { _type: 'reference', _ref: targetId } },
      unset: ['meetingPointLabel'],
    });
    patched += 1;
  }

  const createdCount = [...labelCounts.keys()].filter((k) => !existingByCoord.has(k)).length;

  console.log(
    `Found ${trails.length} trails: ${toMigrate.length} with old-style geopoint, ` +
      `${alreadyLinked.length} already linked, ${skipped} skipped (no coord match).`
  );
  console.log(`Creating ${createdCount} meetingPoint document(s), patching ${patched} trail(s).`);

  if (createdCount > 0) {
    const result = await createTx.commit();
    console.log(`Created ${result.results.length} meeting point(s).`);
  }
  if (patched > 0) {
    const result = await patchTx.commit();
    console.log(`Patched ${result.results.length} trail(s).`);
  }

  if (createdCount === 0 && patched === 0) {
    console.log('Nothing to migrate.');
  }
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
