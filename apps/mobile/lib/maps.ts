import type { GeoPoint } from '@/lib/sanity/types';

/** Opens Google Maps driving directions to the trail meeting point. */
export function googleMapsDirectionsUrl(point: GeoPoint): string {
  const destination = `${point.lat},${point.lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
