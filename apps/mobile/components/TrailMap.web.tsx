import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { radii } from '@/constants/Theme';
import { elevationColor, elevationRange, fetchGpxTrack, type GpxPoint } from '@/lib/gpx';
import { getDefaultProvider } from '@/lib/mapProviders';
import { applyGestureLock } from '@/lib/gestureLock';

type Props = {
  gpxUrl: string;
  height?: number;
};

export function TrailMap({ gpxUrl, height = 240 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const points = await fetchGpxTrack(gpxUrl);
        if (cancelled || points.length === 0 || !containerRef.current) return;
        const L = await import('leaflet');
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, {
          zoomControl: false,
          attributionControl: false,
        });
        mapRef.current = map;
        applyGestureLock(map);
        const provider = getDefaultProvider();
        L.tileLayer(provider.tileUrl, {
          maxZoom: provider.maxZoom,
          detectRetina: provider.retina,
          attribution: provider.attribution,
        }).addTo(map);

        const { eMin, eMax, eleOf } = elevationRange(points);
        if (eMax > eMin) {
          for (let i = 0; i < points.length - 1; i++) {
            const a = points[i];
            const b = points[i + 1];
            L.polyline(
              [
                [a.lat, a.lng],
                [b.lat, b.lng],
              ],
              {
                color: elevationColor((eleOf(a) + eleOf(b)) / 2, eMin, eMax),
                weight: 4,
                opacity: 0.9,
                lineJoin: 'round',
                lineCap: 'round',
              }
            ).addTo(map);
          }
        } else {
          L.polyline(
            points.map(p => [p.lat, p.lng]),
            { color: '#dde2e4', weight: 4, opacity: 0.9 }
          ).addTo(map);
        }
        L.marker([points[0].lat, points[0].lng], {
          icon: L.divIcon({
            className: '',
            iconSize: [28, 36],
            iconAnchor: [14, 34],
            html: startPinSvg,
          }),
        }).addTo(map);
        map.fitBounds(points.map(p => [p.lat, p.lng]));
      } catch {
        // leave the map empty if the track fails to load
      }
    };
    init();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [gpxUrl]);

  return (
    <View style={{ height, borderRadius: radii.xl, overflow: 'hidden' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const startPinSvg = `<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" d="M14 0C6.27 0 0 6.27 0 14c0 9.8 12 21.5 12.6 22.1a1 1 0 0 0 1.4 0C15 35.5 28 23.8 28 14 28 6.27 21.73 0 14 0z M14 8A6 6 0 1 0 14 20A6 6 0 1 0 14 8Z" fill="#ffffff" stroke="rgba(22,27,19,0.35)" stroke-width="1.5"/>
</svg>`;
