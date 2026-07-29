import { Platform } from 'react-native';

import { createClient } from '@sanity/client';

const projectId = process.env.EXPO_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.EXPO_PUBLIC_SANITY_DATASET ?? 'production';

export function isSanityConfigured(): boolean {
  return Boolean(projectId && projectId !== 'your_project_id');
}

export const sanityClient = createClient({
  projectId: projectId || 'missing',
  dataset,
  apiVersion: '2025-05-25',
  // Expo web runs in the browser; some setups block CDN endpoints.
  // Mobile apps are not affected by CORS, but the web usually is.
  useCdn: Platform.OS !== 'web',
});
