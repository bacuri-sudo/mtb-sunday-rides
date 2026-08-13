import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { radii } from '@/constants/Theme';
import { fetchGpxTrack, type LatLng } from '@/lib/gpx';
import { buildTrailMapHtml } from '@/lib/leafletHtml';

type Props = {
  gpxUrl: string;
  height?: number;
};

export function TrailMap({ gpxUrl, height = 280 }: Props) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchGpxTrack(gpxUrl)
      .then((points: LatLng[]) => {
        if (!cancelled && points.length > 0) {
          setHtml(buildTrailMapHtml(points));
        }
      })
      .catch(() => {
        // leave the map hidden if the track fails to load
      });
    return () => {
      cancelled = true;
    };
  }, [gpxUrl]);

  return (
    <View style={{ height, borderRadius: radii.xl, overflow: 'hidden' }}>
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
