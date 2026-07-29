import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';

export async function downloadAndShareGpx(
  url: string,
  filename?: string | null
): Promise<void> {
  const safeName = (filename ?? 'trail.gpx').replace(/[^\w.-]/g, '_');
  const localUri = `${FileSystem.cacheDirectory}${safeName}`;

  const result = await FileSystem.downloadAsync(url, localUri);
  if (result.status !== 200) {
    throw new Error(`Download failed (${result.status})`);
  }

  if (Platform.OS === 'web') {
    await Linking.openURL(url);
    return;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(result.uri, {
      mimeType: 'application/gpx+xml',
      UTI: 'com.topografix.gpx',
    });
  } else {
    await Linking.openURL(url);
  }
}
