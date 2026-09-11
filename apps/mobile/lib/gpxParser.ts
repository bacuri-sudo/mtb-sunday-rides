import { GpxPoint } from './gpx';

/**
 * GPX Parser with performance optimizations
 *
 * This module provides utilities for parsing and caching GPX track data.
 * It uses memoization to avoid re-parsing the same GPX data and reduces
 * track point density for improved rendering performance.
 */

// In-memory cache for parsed GPX tracks
const gpxCache = new Map<string, GpxPoint[]>();

// Maximum number of cached items (prevent memory growth)
const MAX_CACHE_SIZE = 20;

/**
 * Parse GPX track with caching
 *
 * Caches parsed results to avoid re-parsing the same GPX data.
 * The cache is bounded to prevent memory leaks.
 *
 * @param gpx - GPX XML string
 * @param cacheKey - Optional cache key (defaults to hash of gpx string)
 * @returns Array of lat/lng points
 */
export function parseGpxTrackWithCache(gpx: string, cacheKey?: string): GpxPoint[] {
  const key = cacheKey ?? hashString(gpx);

  // Return cached result if available
  if (gpxCache.has(key)) {
    return gpxCache.get(key)!;
  }

  // Parse the GPX
  const points = parseGpxTrackFast(gpx);

  // Add to cache (with LRU eviction)
  if (gpxCache.size >= MAX_CACHE_SIZE) {
    // Remove oldest entry (first entry in Map)
    const firstKey = gpxCache.keys().next().value;
    if (firstKey) {
      gpxCache.delete(firstKey);
    }
  }
  gpxCache.set(key, points);

  return points;
}

/**
 * Fast GPX parser using regex (optimized version)
 *
 * More efficient than DOM parsing for simple track extraction.
 * Uses a single pass through the string.
 */
function parseGpxTrackFast(gpx: string): GpxPoint[] {
  const points: GpxPoint[] = [];
  // Matches an entire <trkpt> element (with body or self-closing) so the
  // contained <ele> can be captured alongside lat/lon.
  const trkptRegex = /<trkpt\b[^>]*>([\s\S]*?)<\/trkpt>|<trkpt\b[^>]*\/>/g;
  let match: RegExpExecArray | null;

  while ((match = trkptRegex.exec(gpx)) !== null) {
    const lat = parseAttr(match[0], 'lat');
    const lng = parseAttr(match[0], 'lon');

    if (isNaN(lat) || isNaN(lng)) {
      continue;
    }

    let ele: number | undefined;
    if (match[1]) {
      const eleMatch = match[1].match(/<ele>\s*([^<\s][^<]*?)\s*<\/ele>/i);
      if (eleMatch) {
        const value = parseFloat(eleMatch[1]);
        if (!isNaN(value)) {
          ele = value;
        }
      }
    }

    const point: GpxPoint = { lat, lng };
    if (ele !== undefined) {
      point.ele = ele;
    }
    points.push(point);
  }

  return points;
}

/**
 * Extract a named attribute value from a GPX element tag.
 * Attribute order/quoting is normalized so "lat=..." and "lon=..." resolve
 * regardless of their position or quote style.
 */
function parseAttr(tag: string, name: string): number {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, 'i'));
  return match ? parseFloat(match[1]) : NaN;
}

/**
 * Simplify track by reducing point density
 *
 * Uses Douglas-Peucker algorithm for line simplification while
 * preserving the overall shape. Significantly improves rendering
 * performance for tracks with thousands of points.
 *
 * @param points - Original track points
 * @param tolerance - Simplification tolerance (degrees). Higher = more aggressive
 * @returns Simplified array of points
 *
 * @example
 * ```typescript
 * const points = parseGpxTrack(gpx); // 5000 points
 * const simplified = simplifyTrack(points, 0.0001); // ~500 points
 * ```
 */
export function simplifyTrack(points: GpxPoint[], tolerance: number = 0.0001): GpxPoint[] {
  if (points.length <= 2) return points;
  return douglasPeucker(points, tolerance);
}

/**
 * Douglas-Peucker line simplification algorithm
 *
 * Recursively removes points that don't significantly affect the line shape.
 */
function douglasPeucker(points: GpxPoint[], tolerance: number): GpxPoint[] {
  if (points.length <= 2) return points;

  // Find point with maximum distance from line
  let maxDistance = 0;
  let maxIndex = 0;
  const end = points.length - 1;

  for (let i = 1; i < end; i++) {
    const distance = perpendicularDistance(points[i], points[0], points[end]);
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }

  // If max distance is greater than tolerance, recursively simplify
  if (maxDistance > tolerance) {
    const left = douglasPeucker(points.slice(0, maxIndex + 1), tolerance);
    const right = douglasPeucker(points.slice(maxIndex), tolerance);

    // Combine results (remove duplicate middle point)
    return [...left.slice(0, -1), ...right];
  }

  // If all points are within tolerance, return just endpoints
  return [points[0], points[end]];
}

/**
 * Calculate perpendicular distance from point to line segment
 */
function perpendicularDistance(point: GpxPoint, lineStart: GpxPoint, lineEnd: GpxPoint): number {
  const dx = lineEnd.lng - lineStart.lng;
  const dy = lineEnd.lat - lineStart.lat;

  // Normalize
  const mag = Math.sqrt(dx * dx + dy * dy);
  if (mag === 0) {
    return distance(point, lineStart);
  }

  const u = ((point.lng - lineStart.lng) * dx + (point.lat - lineStart.lat) * dy) / (mag * mag);

  // Clamp to line segment
  const clamped = Math.max(0, Math.min(1, u));
  const closest: GpxPoint = {
    lat: lineStart.lat + clamped * dy,
    lng: lineStart.lng + clamped * dx,
  };

  return distance(point, closest);
}

/**
 * Calculate Euclidean distance between two points
 * (Simplified for small areas; not geodesic)
 */
function distance(p1: GpxPoint, p2: GpxPoint): number {
  const dx = p2.lng - p1.lng;
  const dy = p2.lat - p1.lat;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Simple string hash function for cache keys
 * Uses FNV-1a algorithm for fast, reasonable distribution
 */
function hashString(str: string): string {
  let hash = 2166136261; // FNV offset basis

  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619); // FNV prime
  }

  return (hash >>> 0).toString(36);
}

/**
 * Clear the GPX cache (useful for memory management)
 */
export function clearGpxCache(): void {
  gpxCache.clear();
}

/**
 * Get cache statistics (for debugging)
 */
export function getGpxCacheStats() {
  return {
    size: gpxCache.size,
    maxSize: MAX_CACHE_SIZE,
    keys: Array.from(gpxCache.keys()),
  };
}

/**
 * Adaptive simplification based on track length
 *
 * Automatically determines optimal tolerance based on number of points.
 * Useful when you don't know the track complexity in advance.
 *
 * @param points - Original track points
 * @param targetPoints - Desired number of points (default: 200)
 * @returns Simplified track
 */
export function simplifyTrackAdaptive(points: GpxPoint[], targetPoints: number = 200): GpxPoint[] {
  if (points.length <= targetPoints) return points;

  // Start with a reasonable tolerance
  let tolerance = 0.0001;
  let simplified = simplifyTrack(points, tolerance);

  // Binary search for optimal tolerance
  let minTolerance = 0.00001;
  let maxTolerance = 0.001;
  let iterations = 0;
  const maxIterations = 10;

  while (
    Math.abs(simplified.length - targetPoints) > targetPoints * 0.1 &&
    iterations < maxIterations
  ) {
    if (simplified.length > targetPoints) {
      minTolerance = tolerance;
      tolerance = (tolerance + maxTolerance) / 2;
    } else {
      maxTolerance = tolerance;
      tolerance = (tolerance + minTolerance) / 2;
    }
    simplified = simplifyTrack(points, tolerance);
    iterations++;
  }

  return simplified;
}
