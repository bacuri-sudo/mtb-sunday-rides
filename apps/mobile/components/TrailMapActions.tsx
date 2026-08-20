import { cloneElement, isValidElement, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

import { flatStyle } from '@/lib/styles';
import { downloadAndShareGpx } from '@/lib/gpx';
import { openUrl } from '@/lib/openUrl';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

import WikilocIcon from '@/assets/icons/wikiloc.svg';
import GpxIcon from '@/assets/icons/gpx.svg';

type Props = {
  wikilocUrl: string | null | undefined;
  gpxUrl: string | null | undefined;
  gpxFilename?: string | null | undefined;
};

export function TrailMapActions({ wikilocUrl, gpxUrl, gpxFilename }: Props) {
  const { t } = useI18n();
  const [gpxLoading, setGpxLoading] = useState(false);

  async function handleWikiloc() {
    if (!wikilocUrl) return;
    try {
      await openUrl(wikilocUrl);
    } catch {
      Alert.alert(t('error'), t('couldNotOpenWikiloc'));
    }
  }

  async function handleGpx() {
    if (!gpxUrl) {
      Alert.alert(t('gpxUnavailable'), t('noGpxFile'));
      return;
    }
    setGpxLoading(true);
    try {
      await downloadAndShareGpx(gpxUrl, gpxFilename);
    } catch {
      Alert.alert(t('error'), t('couldNotDownloadGpx'));
    } finally {
      setGpxLoading(false);
    }
  }

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <MapActionButton
        label={t('openOnWikiloc')}
        icon={<WikilocIcon width={18} height={18} color={dsColors.brand} />}
        onPress={handleWikiloc}
        disabled={!wikilocUrl}
      />
      <MapActionButton
        label={t('downloadGpx')}
        icon={<GpxIcon width={18} height={18} color={dsColors.brand} />}
        onPress={handleGpx}
        disabled={!gpxUrl}
        loading={gpxLoading}
      />
    </View>
  );
}

function MapActionButton({
  label,
  icon,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const muted = disabled || loading;
  const accent = dark ? dsColors.yellow : dsColors.deep;
  const iconColor = dark ? dsColors.yellow : dsColors.brand;
  const clonedIcon =
    isValidElement<{ color?: string }>(icon) && typeof icon.type === 'function'
      ? cloneElement(icon, { color: muted ? dsColors.terrain : iconColor })
      : icon;

  return (
    <Pressable
      style={({ pressed }) =>
        flatStyle({
          flex: 1,
          height: 42,
          borderRadius: radii.full,
          borderWidth: 1,
          borderColor: accent,
          backgroundColor: 'transparent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          opacity: muted ? 0.35 : 1,
          transform: pressed && !muted ? [{ scale: 0.97 }] : [],
        })
      }
      onPress={onPress}
      disabled={muted}
      accessibilityLabel={label}
      accessibilityRole="button">
      {loading ? (
        <ActivityIndicator color={accent} />
      ) : (
        clonedIcon
      )}
      <Text
        style={{
          fontFamily: fonts.mono,
          fontSize: 12,
          lineHeight: 12,
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: 0.8,
          color: accent,
        }}>
        {label}
      </Text>
    </Pressable>
  );
}