import { cloneElement, isValidElement, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';
import { MapPin } from 'lucide-react-native';

import { flatStyle } from '@/lib/styles';

import { downloadAndShareGpx } from '@/lib/gpx';
import { googleMapsDirectionsUrl } from '@/lib/maps';
import { openUrl } from '@/lib/openUrl';
import type { Trail } from '@/lib/sanity/types';
import { PillButton } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';

import WikilocIcon from '@/assets/icons/wikiloc.svg';
import GpxIcon from '@/assets/icons/gpx.svg';

type Props = Pick<
  Trail,
  'meetingPoint' | 'wikilocUrl' | 'gpxUrl' | 'gpxFilename'
>;

export function TrailActions({
  meetingPoint,
  wikilocUrl,
  gpxUrl,
  gpxFilename,
}: Props) {
  const [gpxLoading, setGpxLoading] = useState(false);

  async function handleMaps() {
    try {
      await openUrl(googleMapsDirectionsUrl(meetingPoint));
    } catch {
      Alert.alert('Error', 'Could not open Google Maps.');
    }
  }

  async function handleWikiloc() {
    try {
      await openUrl(wikilocUrl);
    } catch {
      Alert.alert('Error', 'Could not open Wikiloc.');
    }
  }

  async function handleGpx() {
    if (!gpxUrl) {
      Alert.alert('GPX unavailable', 'No GPX file uploaded for this trail yet.');
      return;
    }
    setGpxLoading(true);
    try {
      await downloadAndShareGpx(gpxUrl, gpxFilename);
    } catch {
      Alert.alert('Error', 'Could not download the GPX file.');
    } finally {
      setGpxLoading(false);
    }
  }

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
      <NavigateButton label="Navigate to trailhead" onPress={handleMaps} />
      <IconActionButton
        label="Open on Wikiloc"
        onPress={handleWikiloc}
        disabled={!wikilocUrl}
        icon={<WikilocIcon width={22} height={22} color={dsColors.deep} />}
      />
      <IconActionButton
        label="Download GPX"
        onPress={handleGpx}
        disabled={!gpxUrl}
        loading={gpxLoading}
        icon={<GpxIcon width={22} height={22} color={dsColors.deep} />}
      />
    </View>
  );
}

function NavigateButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PillButton
      size="sm"
      variant="primary"
      onPress={onPress}
      icon={<MapPin size={14} color={dsColors.deep} strokeWidth={2.5} />}
      style={{ flex: 1 }}>
      {label}
    </PillButton>
  );
}

function IconActionButton({
  label,
  icon,
  onPress,
  loading,
  disabled,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const colorScheme = useColorScheme();
  const muted = disabled || loading;
  const iconColor = colorScheme === 'dark' ? dsColors.ice : dsColors.brand;
  const clonedIcon =
    isValidElement<{ color?: string }>(icon) && typeof icon.type === 'function'
      ? cloneElement(icon, { color: muted ? dsColors.terrain : iconColor })
      : icon;

  return (
    <Pressable
      style={({ pressed }) =>
        flatStyle(
          {
            width: 38,
            height: 38,
            borderRadius: radii.full,
            borderWidth: 1,
            borderColor: colorScheme === 'dark' ? dsColors.yellow : dsColors.deep,
            backgroundColor: 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: muted ? 0.35 : 1,
            transform: pressed && !muted ? [{ scale: 0.95 }] : [],
          }
        )
      }
      onPress={onPress}
      disabled={muted}
      accessibilityLabel={label}
      accessibilityRole="button">
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        clonedIcon
      )}
    </Pressable>
  );
}
