import { memo, useEffect, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { radii } from '@/constants/Theme';
import { fetchGpxTrack, type GpxPoint } from '@/lib/gpx';
import { buildTrailMapHtml } from '@/lib/leafletHtml';

type Props = {
  gpxUrl: string;
  height?: number;
};

/**
 * TrailMap Component with Performance Optimizations
 *
 * - Uses React.memo to prevent unnecessary re-renders
 * - Caches parsed GPX data by URL
 * - Simplifies tracks to ~250 points for faster rendering
 * - Shows loading state during fetch/parse
 */
function TrailMapComponent({ gpxUrl, height = 240 }: Props) {
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchGpxTrack(gpxUrl, true) // true = simplify track for performance
      .then((points: GpxPoint[]) => {
        if (!cancelled && points.length > 0) {
          setHtml(buildTrailMapHtml(points));
          setLoading(false);
        }
      })
      .catch(() => {
        // Leave the map hidden if the track fails to load
        if (!cancelled) {
          setLoading(false);
        }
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

// Memoize component to prevent re-renders when parent re-renders
// Only re-render if gpxUrl or height changes
export const TrailMap = memo(TrailMapComponent);
