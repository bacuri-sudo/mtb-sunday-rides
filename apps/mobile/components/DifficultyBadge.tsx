import { View, Text } from 'react-native';

import { difficultyConfig } from '@/lib/trail';
import type { TrailDifficulty } from '@/lib/sanity/types';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, fonts, radii } from '@/constants/Theme';

type Props = {
  difficulty: TrailDifficulty;
  light?: boolean;
};

export function DifficultyBadge({ difficulty, light }: Props) {
  const { t } = useI18n();
  const { labelKey, color } = difficultyConfig[difficulty];

  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: radii.sm,
        backgroundColor: light ? dsColors.sage : color,
      }}>
      <Text
        style={{
          color: dsColors.white,
          fontSize: 12,
          fontFamily: fonts.mono,
        }}>
        {t(labelKey)}
      </Text>
    </View>
  );
}
