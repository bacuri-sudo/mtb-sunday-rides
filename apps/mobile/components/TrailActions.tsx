import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';

import { flatStyle } from '@/lib/styles';

import { downloadAndShareGpx } from '@/lib/gpx';
import { googleMapsDirectionsUrl } from '@/lib/maps';
import { openUrl } from '@/lib/openUrl';
import type { Trail } from '@/lib/sanity/types';
import { Text, ButtonText } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

type Props = Pick<
  Trail,
  'meetingPoint' | 'meetingPointLabel' | 'wikilocUrl' | 'gpxUrl' | 'gpxFilename'
>;

export function TrailActions({
  meetingPoint,
  meetingPointLabel,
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
    <View style={{ gap: spacing.md }}>
      <ActionButton
        label="Navigate to trailhead"
        onPress={handleMaps}
        primary
      />
      <Text style={{ fontSize: 12, fontFamily: fonts.mono, color: dsColors.terrain, marginTop: -spacing.sm, paddingHorizontal: 14 }}>
        {meetingPointLabel}
      </Text>
      <ActionButton label="Open on Wikiloc" onPress={handleWikiloc} />
      <ActionButton
        label="Download GPX"
        onPress={handleGpx}
        loading={gpxLoading}
        disabled={!gpxUrl}
      />
    </View>
  );
}

function ActionButton({
  label,
  subtitle,
  onPress,
  primary,
  loading,
  disabled,
}: {
  label: string;
  subtitle?: string;
  onPress: () => void;
  primary?: boolean;
  loading?: boolean;
  disabled?: boolean;
}) {
  const colorScheme = useColorScheme();
  return (
    <Pressable
      style={({ pressed }) =>
        flatStyle(
          {
            padding: 14,
            borderRadius: radii.full,
            borderWidth: 1,
            borderColor: primary ? dsColors.yellow : dsColors.yellow,
            backgroundColor: primary ? dsColors.yellow : 'transparent',
            opacity: disabled || loading ? 0.35 : 1,
            transform: pressed && !disabled && !loading ? [{ scale: 0.98 }] : [],
          },
          pressed && !disabled && !loading && primary && {
            boxShadow: `0 4px 12px 0 ${dsColors.yellow}4D`,
            elevation: 4,
          }
        )
      }
      onPress={onPress}
      disabled={disabled || loading}>
      {loading ? (
        <ActivityIndicator color={dsColors.deep} />
      ) : (
        <>
          <ButtonText
            style={{ color: primary ? dsColors.deep : colorScheme === 'dark' ? dsColors.yellow : dsColors.deep }}>
            {label}
          </ButtonText>
          {subtitle ? (
            <Text
              style={{
                fontSize: 12,
                color: primary ? dsColors.deep : dsColors.terrain,
                opacity: 0.8,
                marginTop: 2,
              }}
              numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </>
      )}
    </Pressable>
  );
}
