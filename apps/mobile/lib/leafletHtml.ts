import { elevationRange, elevationColor, type GpxPoint } from '@/lib/gpx';
import { getDefaultProvider, type MapProvider } from '@/lib/mapProviders';
import { gestureLockScript } from '@/lib/gestureLock';

export type TrailheadPoint = { name: string; lat: number; lng: number };

export const TRAILHEAD_PIN_SVG =
  '<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M14 0C6.27 0 0 6.27 0 14c0 9.8 12 21.5 12.6 22.1a1 1 0 0 0 1.4 0C15 35.5 28 23.8 28 14 28 6.27 21.73 0 14 0z M14 8A6 6 0 1 0 14 20A6 6 0 1 0 14 8Z" fill="#1d6ea5"/></svg>';

export function trailheadMarkerHtml(name: string): string {
  const safe = name
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  if (!safe.trim()) {
    return TRAILHEAD_PIN_SVG;
  }
  return (
    '<div style="display:flex;flex-direction:column;align-items:center;">' +
    TRAILHEAD_PIN_SVG +
    '<span class="th-label" style="font-family:monospace;font-size:11px;font-weight:700;line-height:1;color:#161b13;background:rgba(255,255,255,0.95);border:1px solid rgba(22,27,19,0.15);padding:3px 8px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.2);margin-top:2px;white-space:nowrap;">' +
    safe +
    '</span></div>'
  );
}

export function buildTrailMapHtml(
  points: GpxPoint[],
  provider: MapProvider = getDefaultProvider()
): string {
  const coords = JSON.stringify(points.map(p => [p.lat, p.lng]));
  const { eMin, eMax, eleOf } = elevationRange(points);
  const hasElevation = eMax > eMin;
  const segments = hasElevation
    ? points.slice(0, -1).map((a, i) => {
        const b = points[i + 1];
        return [a.lat, a.lng, b.lat, b.lng, elevationColor((eleOf(a) + eleOf(b)) / 2, eMin, eMax)];
      })
    : [];
  const segmentsJson = JSON.stringify(segments);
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
  var segments = ${segmentsJson};
  var map = L.map('map', { zoomControl: false, attributionControl: false }).fitBounds(points);
  L.tileLayer('${provider.tileUrl}', {
    maxZoom: ${provider.maxZoom}${retinaOption}
  }).addTo(map);
  if (${hasElevation.toString()}) {
    segments.forEach(function (s) {
      L.polyline([[s[0], s[1]], [s[2], s[3]]], {
        color: s[4], weight: 4, opacity: 0.9, lineJoin: 'round', lineCap: 'round'
      }).addTo(map);
    });
  } else {
    L.polyline(points, { color: '#dde2e4', weight: 4, opacity: 0.9 }).addTo(map);
  }
  L.marker([points[0][0], points[0][1]], {
    icon: L.divIcon({
      className: '',
      iconSize: [28, 36],
      iconAnchor: [14, 34],
      html: '<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M14 0C6.27 0 0 6.27 0 14c0 9.8 12 21.5 12.6 22.1a1 1 0 0 0 1.4 0C15 35.5 28 23.8 28 14 28 6.27 21.73 0 14 0z M14 8A6 6 0 1 0 14 20A6 6 0 1 0 14 8Z" fill="#ffffff" stroke="rgba(22,27,19,0.35)" stroke-width="1.5"/></svg>'
    })
  }).addTo(map);
  var fitting = false;
  var fit = function () {
    if (fitting) return;
    fitting = true;
    map.invalidateSize(true);
    map.fitBounds(points, { padding: [10, 10], maxZoom: 16 });
    setTimeout(function () { fitting = false; }, 60);
  };
  window.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  try {
    if (window.ResizeObserver) {
      new ResizeObserver(function () { setTimeout(fit, 30); }).observe(document.getElementById('map'));
    }
  } catch (e) {}
  ${gestureLockScript()}
</script>
</body>
</html>`;
}

export function buildTrailheadsMapHtml(
  points: TrailheadPoint[],
  provider: MapProvider = getDefaultProvider()
): string {
  const markers = JSON.stringify(points.map(p => ({ name: p.name, lat: p.lat, lng: p.lng })));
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
  var PIN = '${TRAILHEAD_PIN_SVG}';
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function markerHtml(name) {
    if (!name || !name.trim()) { return PIN; }
    return '<div style="display:flex;flex-direction:column;align-items:center;">' + PIN +
'<span class="th-label" style="font-family:monospace;font-size:11px;font-weight:700;line-height:1;color:#161b13;background:rgba(255,255,255,0.95);border:1px solid rgba(22,27,19,0.15);padding:3px 8px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.2);margin-top:2px;white-space:nowrap;">' +
      esc(name) + '</span></div>';
  }
  var points = ${markers};
  var map = L.map('map', { zoomControl: false, attributionControl: false });
  L.tileLayer('${provider.tileUrl}', {
    maxZoom: ${provider.maxZoom}${retinaOption}
  }).addTo(map);
  var bounds = L.latLngBounds([]);
  var markers = [];
  points.forEach(function (p) {
    var ll = L.latLng(p.lat, p.lng);
    bounds.extend(ll);
    var marker = L.marker(ll, {
      icon: L.divIcon({
        className: '',
        iconSize: [28, 56],
        iconAnchor: [14, 36],
        html: markerHtml(p.name)
      })
    }).addTo(map);
    markers.push(marker);
  });
  if (points.length === 1) {
    map.setView([points[0].lat, points[0].lng], 15);
  } else {
    map.fitBounds(bounds, { padding: [40, 40] });
  }
  function overlaps(cand, occupied) {
    return occupied.some(function (r) {
      return !(cand.right <= r.left || cand.left >= r.right || cand.bottom <= r.top || cand.top >= r.bottom);
    });
  }
  function placeLabel(m, occupied) {
    var el = m.getElement();
    if (!el) return;
    var label = el.querySelector('.th-label');
    if (!label) return;
    label.style.transform = 'translateX(0px)';
    var base = label.getBoundingClientRect();
    var step = 6;
    var maxShift = 240;
    for (var dx = 0; dx <= maxShift; dx += step) {
      var cand = { left: base.left + dx, right: base.right + dx, top: base.top, bottom: base.bottom };
      if (!overlaps(cand, occupied)) {
        label.style.transform = 'translateX(' + dx + 'px)';
        occupied.push(cand);
        return;
      }
    }
    for (var dy = -step; dy >= -maxShift; dy -= step) {
      var cand2 = { left: base.left + dy, right: base.right + dy, top: base.top, bottom: base.bottom };
      if (!overlaps(cand2, occupied)) {
        label.style.transform = 'translateX(' + dy + 'px)';
        occupied.push(cand2);
        return;
      }
    }
  }
  function hideOverlapping() {
    var occupied = [];
    markers.forEach(function (m) {
      var el = m.getElement();
      if (!el) return;
      var pin = el.querySelector('svg');
      if (!pin) return;
      var pr = pin.getBoundingClientRect();
      occupied.push({ left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom });
    });
    markers.forEach(function (m) {
      placeLabel(m, occupied);
    });
  }
  map.on('moveend zoomend', function () { setTimeout(hideOverlapping, 0); });
  setTimeout(hideOverlapping, 60);
  var fitting = false;
  var fit = function () {
    if (fitting) return;
    fitting = true;
    map.invalidateSize(true);
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 15);
    } else {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
    setTimeout(function () { fitting = false; }, 60);
  };
  window.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  try {
    if (window.ResizeObserver) {
      new ResizeObserver(function () { setTimeout(fit, 30); }).observe(document.getElementById('map'));
    }
  } catch (e) {}
  ${gestureLockScript({ allowSingleFingerDrag: true })}
</script>
</body>
</html>`;
}
