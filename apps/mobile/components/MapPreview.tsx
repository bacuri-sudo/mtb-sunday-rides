import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { radii } from '@/constants/Theme';
import { fetchGpxTrack, type LatLng } from '@/lib/gpx';
import { buildTrailMapHtml } from '@/lib/leafletHtml';
import type { MapProvider } from '@/lib/mapProviders';

type Props = {
  provider: MapProvider;
  gpxUrl: string;
  height?: number;
};

export function MapPreview({ provider, gpxUrl, height = 240 }: Props) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchGpxTrack(gpxUrl)
      .then((points: LatLng[]) => {
        if (!cancelled && points.length > 0) {
          setHtml(buildTrailMapHtml(points, provider));
        }
      })
      .catch(() => {
        // leave the map hidden if the track fails to load
      });
    return () => {
      cancelled = true;
    };
  }, [provider, gpxUrl]);

  return (
    <View style={{ height, borderRadius: radii.lg, overflow: 'hidden' }}>
      {html && (
        <WebView
          source={{ html }}
          style={{ flex: 1, backgroundColor: 'transparent' }}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}
