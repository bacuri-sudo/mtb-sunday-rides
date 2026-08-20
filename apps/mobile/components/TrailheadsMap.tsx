import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { buildTrailheadsMapHtml, type TrailheadPoint } from '@/lib/leafletHtml';

type Props = {
  points: TrailheadPoint[];
  height?: number;
};

export function TrailheadsMap({ points, height }: Props) {
  const html = points.length === 0 ? null : buildTrailheadsMapHtml(points);

  return (
    <View style={height ? { height } : { flex: 1 }}>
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