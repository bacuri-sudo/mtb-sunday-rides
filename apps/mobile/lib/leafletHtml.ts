import type { LatLng } from '@/lib/gpx';
import { getDefaultProvider, type MapProvider } from '@/lib/mapProviders';
import { GESTURE_LOCK_JS } from '@/lib/gestureLock';

export function buildTrailMapHtml(
  points: LatLng[],
  provider: MapProvider = getDefaultProvider()
): string {
  const coords = JSON.stringify(points.map((p) => [p.lat, p.lng]));
  const retinaOption = provider.retina ? ', detectRetina: true' : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; }
  body { background: #0b0f0d; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var points = ${coords};
  var map = L.map('map', { zoomControl: false, attributionControl: false }).fitBounds(points);
  L.tileLayer('${provider.tileUrl}', {
    maxZoom: ${provider.maxZoom}${retinaOption}
  }).addTo(map);
  L.polyline(points, { color: '#dde2e4', weight: 4, opacity: 0.9 }).addTo(map);
  L.marker([points[0][0], points[0][1]], {
    icon: L.divIcon({
      className: '',
      iconSize: [28, 36],
      iconAnchor: [14, 34],
      html: '<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M14 0C6.27 0 0 6.27 0 14c0 9.8 12 21.5 12.6 22.1a1 1 0 0 0 1.4 0C15 35.5 28 23.8 28 14 28 6.27 21.73 0 14 0z M14 8A6 6 0 1 0 14 20A6 6 0 1 0 14 8Z" fill="#1d6ea5"/></svg>'
    })
  }).addTo(map);
  ${GESTURE_LOCK_JS}
</script>
</body>
</html>`;
}
