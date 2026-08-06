import { View, Text } from 'react-native';

import { difficultyConfig } from '@/lib/trail';
import type { TrailDifficulty } from '@/lib/sanity/types';
import { radii, fonts } from '@/constants/Theme';

type Props = {
  difficulty: TrailDifficulty;
  light?: boolean;
};

export function DifficultyBadge({ difficulty, light }: Props) {
  const { label, color } = difficultyConfig[difficulty];

  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: radii.sm,
        backgroundColor: light ? '#578872' : color,
      }}>
      <Text
        style={{
          color: '#fff',
          fontSize: 12,
          fontFamily: fonts.mono,
        }}>
        {label}
      </Text>
    </View>
  );
}
