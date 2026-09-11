import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';

import { buildCacheKey, readCache, writeCache } from './queryCache';
import { parseGpxTrackWithCache, simplifyTrackAdaptive } from './gpxParser';

export type LatLng = {
  lat: number;
  lng: number;
};

export type GpxPoint = LatLng & {
  ele?: number;
};

/** Great-circle distance between two points, in kilometers. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/**
 * Fetch and parse GPX track from URL with caching and simplification
 *
 * Performance optimizations:
 * - Caches parsed results by URL
 * - Simplifies tracks to ~200-300 points for faster rendering
 * - Uses optimized regex parser instead of DOM parsing
 *
 * @param url - GPX file URL
 * @param simplify - Whether to simplify the track (default: true)
 * @returns Array of lat/lng points
 */
export async function fetchGpxTrack(url: string, simplify: boolean = true): Promise<GpxPoint[]> {
  // Namespace bumped to "gpxTrack:v2" so cache entries written before elevation
  // support (lat/lng only) are not reused by the elevation profile.
  const cacheKey = buildCacheKey('gpxTrack:v2', url);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load GPX (${response.status})`);
    }
    const text = await response.text();

    // Parse with caching (uses URL as cache key)
    const points = parseGpxTrackWithCache(text, url);

    const finalPoints =
      simplify && points.length > 300 ? simplifyTrackAdaptive(points, 250) : points;

    writeCache(cacheKey, finalPoints);

    return finalPoints;
  } catch (err) {
    const cached = await readCache<GpxPoint[]>(cacheKey);
    if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
      return cached.data;
    }
    throw err;
  }
}

/**
 * Legacy parse function for backwards compatibility
 * Uses the new optimized parser under the hood
 */
export function parseGpxTrack(gpx: string): GpxPoint[] {
  return parseGpxTrackWithCache(gpx);
}

export async function downloadAndShareGpx(url: string, filename?: string | null): Promise<void> {
  const safeName = (filename ?? 'trail.gpx').replace(/[^\w.-]/g, '_');

  if (Platform.OS === 'web') {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Download failed (${response.status})`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return;
  }

  const localUri = `${FileSystem.cacheDirectory}${safeName}`;
  const result = await FileSystem.downloadAsync(url, localUri);
  if (result.status !== 200) {
    throw new Error(`Download failed (${result.status})`);
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(result.uri, {
      mimeType: 'application/gpx+xml',
      UTI: 'com.topografix.gpx',
    });
  } else {
    await Linking.openURL(url);
  }
}
