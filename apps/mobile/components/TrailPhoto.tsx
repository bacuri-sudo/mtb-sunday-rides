import { Image } from 'expo-image';
import { View } from 'react-native';

import { Display, Text } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { appColors, colors as dsColors, fonts, spacing } from '@/constants/Theme';

type Props = {
  photoUrl?: string | null;
  name: string;
  height?: number;
  overlay?: boolean;
  zIndex?: number;
};

export function TrailPhoto({ photoUrl, name, height = 180, overlay = false, zIndex }: Props) {
  const colorScheme = useColorScheme();
  const { t } = useI18n();

  if (!photoUrl) {
    return (
      <View
        style={{
          height,
          backgroundColor: dsColors.ice,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 14, color: dsColors.terrain }}>
          {t('noPhoto')}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ position: 'relative', zIndex }}>
      <Image
        source={{ uri: photoUrl }}
        style={{ width: '100%', height }}
        contentFit="cover"
        accessibilityLabel={t('photoOf', { name })}
      />
      {overlay && (
        <View
          style={{
            position: 'absolute',
            bottom: spacing.md,
            left: spacing.md,
          }}>
          <Display
            style={{
              color: dsColors.white,
              textShadowOffset: { width: 2, height: 2 },
              textShadowRadius: 0,
              textShadowColor: appColors[colorScheme].tint,
            }}>
            {name}
          </Display>
        </View>
      )}
    </View>
  );
}
