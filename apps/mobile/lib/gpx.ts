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

/** Low / high endpoints of the elevation gradient used across charts and maps. */
export const ELEVATION_LOW = '#538FFF';
export const ELEVATION_HIGH = '#FF46A9';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Lerp between the low (#538FFF) and high (#FF46A9) elevation colors, t in [0..1]. */
export function lerpElevationColor(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(ELEVATION_LOW);
  const [r2, g2, b2] = hexToRgb(ELEVATION_HIGH);
  return rgbToHex(r1 + (r2 - r1) * clamped, g1 + (g2 - g1) * clamped, b1 + (b2 - b1) * clamped);
}

/** Map an elevation value to the gradient color given the track's min/max. */
export function elevationColor(ele: number, eMin: number, eMax: number): string {
  return lerpElevationColor(eMax > eMin ? (ele - eMin) / (eMax - eMin) : 0.5);
}

/**
 * Min/max elevation across a track plus a resolver for points without an
 * <ele>, which inherit the nearest known elevation (falls back to eMin).
 */
export function elevationRange(points: GpxPoint[]): {
  eMin: number;
  eMax: number;
  eleOf: (p: GpxPoint) => number;
} {
  let carry: number | undefined;
  let eMin = Infinity;
  let eMax = -Infinity;
  for (const p of points) {
    if (p.ele != null) {
      carry = p.ele;
      if (p.ele < eMin) eMin = p.ele;
      if (p.ele > eMax) eMax = p.ele;
    }
  }
  if (!Number.isFinite(eMin)) {
    eMin = 0;
    eMax = 0;
    return { eMin, eMax, eleOf: () => 0 };
  }
  const known = { eMin, eMax, carry: eMin };
  const eleOf = (p: GpxPoint): number => {
    if (p.ele != null) {
      known.carry = p.ele;
    }
    return known.carry;
  };
  return { eMin, eMax, eleOf };
}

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
