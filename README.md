# MTB Sunday Rides

Mobile app (iOS, Android, PWA) and Sanity CMS for a mountain biking group’s Sunday rides and trail catalog.

## Project structure

```text
mtb-sunday-rides/
├── apps/mobile/          # Expo app (read-only; rides edited in CMS only)
├── studio/               # Sanity Studio (trails + Sunday rides)
└── package.json          # npm workspaces
```

## Prerequisites

- Node.js 20+
- [Sanity account](https://www.sanity.io/manage)
- [Expo Go](https://expo.dev/go) on your phone (optional, for quick testing)

## Phase 0 — Sanity setup

### 1. Create a Sanity project

```bash
cd studio
npx sanity login
npx sanity init --project-plan free
```

If you already have a project, skip `init` and only configure env (step 2).

Alternatively, create a project in [sanity.io/manage](https://www.sanity.io/manage) and copy the **Project ID**.

### 2. Environment files

```bash
cp studio/.env.example studio/.env
cp apps/mobile/.env.example apps/mobile/.env
```

Set the same project ID in both files:

```env
SANITY_STUDIO_PROJECT_ID=abc123xyz
SANITY_STUDIO_DATASET=production
```

```env
EXPO_PUBLIC_SANITY_PROJECT_ID=abc123xyz
EXPO_PUBLIC_SANITY_DATASET=production
```

### 3. Install dependencies (repo root)

```bash
npm install
```

### 4. Start Sanity Studio

```bash
npm run studio
```

Open the local Studio (usually http://localhost:3333). You should see **Trails** and **Sunday ride** document types.

### 5. Import sample trails and rides

```bash
cd studio
npm run seed
```

This imports three sample trails and two upcoming rides. **Photos and GPX files are not in the seed** — open each trail in Studio and upload a photo and GPX before publishing.

### 6. Complete sample content in Studio

For each trail document:

1. Upload **Photo**
2. Upload **GPX file**
3. Publish

Adjust coordinates and Wikiloc URLs to match your real trails.

## Phase 0 — Mobile app

```bash
npm run mobile
```

Press `i` / `a` for simulators, or scan the QR code with Expo Go.

## Phase 1 — App features (current)

- **Rides** tab: upcoming scheduled rides from Sanity, featured next ride, quick “Drive to trailhead”
- **Trails** tab: full trail catalog with photos and stats
- **Trail detail**: description, Google Maps directions, Wikiloc, GPX download/share
- Pull-to-refresh on both tabs

## Content model

| Type | Managed in | Purpose |
|------|------------|---------|
| `trail` | Studio only | Permanent trail catalog |
| `ride` | Studio only | Scheduled Sunday ride → references a trail |

Riders use the app read-only. Organizers schedule rides and maintain trails in Sanity Studio.

## Useful commands

| Command | Description |
|---------|-------------|
| `npm run studio` | Sanity Studio dev server |
| `npm run mobile` | Expo dev server |
| `cd studio && npm run seed` | Re-import sample NDJSON |
| `cd studio && npm run deploy` | Deploy Studio to `*.sanity.studio` |

## Next: Phase 2

- Offline / cached trail data
- PWA manifest and deploy web build
- Search and filter trails by difficulty
- EAS builds for TestFlight and Play Store
