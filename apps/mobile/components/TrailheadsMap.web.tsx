import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { getDefaultProvider } from '@/lib/mapProviders';
import { applyGestureLock } from '@/lib/gestureLock';
import { trailheadMarkerHtml, type TrailheadPoint } from '@/lib/leafletHtml';

type Props = {
  points: TrailheadPoint[];
  height?: number;
};

export function TrailheadsMap({ points, height }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Marker[]>([]);

  useEffect(() => {
    if (points.length === 0 || !containerRef.current) return;
    let cancelled = false;
    const init = async () => {
      try {
        const L = await import('leaflet');
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, {
          zoomControl: false,
          attributionControl: false,
        });
        mapRef.current = map;
        applyGestureLock(map, { allowSingleFingerDrag: true });
        const provider = getDefaultProvider();
        L.tileLayer(provider.tileUrl, {
          maxZoom: provider.maxZoom,
          detectRetina: provider.retina,
          attribution: provider.attribution,
        }).addTo(map);

        const bounds = L.latLngBounds([]);
        markersRef.current = [];
        points.forEach((p) => {
          const latlng = L.latLng(p.lat, p.lng);
          bounds.extend(latlng);
          const marker = L.marker(latlng, {
            icon: L.divIcon({
              className: '',
              iconSize: [28, 56],
              iconAnchor: [14, 36],
              html: trailheadMarkerHtml(p.name),
            }),
          }).addTo(map);
          markersRef.current.push(marker);
        });

        if (points.length === 1) {
          map.setView([points[0].lat, points[0].lng], 15);
        } else {
          map.fitBounds(bounds, { padding: [40, 40] });
        }

        type Rect = { left: number; right: number; top: number; bottom: number };

const overlaps = (cand: Rect, occupied: Rect[]) =>
  occupied.some(
    (r) =>
      !(
        cand.right <= r.left ||
        cand.left >= r.right ||
        cand.bottom <= r.top ||
        cand.top >= r.bottom
      )
  );

const placeLabel = (m: Marker, occupied: Rect[]) => {
  const el = m.getElement() as HTMLElement | null;
  const label = el?.querySelector('.th-label') as HTMLElement | null;
  if (!label) return;
  label.style.transform = 'translateX(0px)';
  const base = label.getBoundingClientRect();
  const step = 6;
  const maxShift = 240;
  for (let dx = 0; dx <= maxShift; dx += step) {
    const cand = { left: base.left + dx, right: base.right + dx, top: base.top, bottom: base.bottom };
    if (!overlaps(cand, occupied)) {
      label.style.transform = `translateX(${dx}px)`;
      occupied.push(cand);
      return;
    }
  }
  for (let dy = -step; dy >= -maxShift; dy -= step) {
    const cand = { left: base.left + dy, right: base.right + dy, top: base.top, bottom: base.bottom };
    if (!overlaps(cand, occupied)) {
      label.style.transform = `translateX(${dy}px)`;
      occupied.push(cand);
      return;
    }
  }
};

const hideOverlapping = (markers: Marker[]) => {
  const occupied: Rect[] = [];
  markers.forEach((m) => {
    const el = m.getElement() as HTMLElement | null;
    const pin = el?.querySelector('svg') as HTMLElement | null;
    if (!pin) return;
    const pr = pin.getBoundingClientRect();
    occupied.push({ left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom });
  });
  markers.forEach((m) => {
    placeLabel(m, occupied);
  });
};
        const onSettle = () => setTimeout(() => hideOverlapping(markersRef.current), 0);
        map.on('moveend zoomend', onSettle);
        setTimeout(() => hideOverlapping(markersRef.current), 60);
      } catch {
        // leave the map empty if the tiles fail to load
      }
    };
    init();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [points]);

  return (
    <View style={height ? { height } : { flex: 1 }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}