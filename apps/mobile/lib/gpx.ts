import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';

export type LatLng = {
  lat: number;
  lng: number;
};

export async function fetchGpxTrack(url: string): Promise<LatLng[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load GPX (${response.status})`);
  }
  const text = await response.text();
  return parseGpxTrack(text);
}

export function parseGpxTrack(gpx: string): LatLng[] {
  const points: LatLng[] = [];
  const trkptRegex = /<trkpt\b[^>]*>/g;
  let match: RegExpExecArray | null;
  while ((match = trkptRegex.exec(gpx)) !== null) {
    const lat = match[0].match(/lat=["']([-+0-9.]+)["']/);
    const lng = match[0].match(/lon=["']([-+0-9.]+)["']/);
    if (lat && lng) {
      points.push({ lat: parseFloat(lat[1]), lng: parseFloat(lng[1]) });
    }
  }
  return points;
}

export async function downloadAndShareGpx(
  url: string,
  filename?: string | null
): Promise<void> {
  const safeName = (filename ?? 'trail.gpx').replace(/[^\w.-]/g, '_');

  if (Platform.OS === 'web') {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Download failed (${response.status})`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return;
  }

  const localUri = `${FileSystem.cacheDirectory}${safeName}`;
  const result = await FileSystem.downloadAsync(url, localUri);
  if (result.status !== 200) {
    throw new Error(`Download failed (${result.status})`);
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
