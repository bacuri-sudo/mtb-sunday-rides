import { View, Text } from 'react-native';
import { Bike, Mountain, Timer } from 'lucide-react-native';

import {
  formatClimbing,
  formatDistanceKm,
  formatDuration,
} from '@/lib/format';
import type { Trail } from '@/lib/sanity/types';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, fonts, spacing } from '@/constants/Theme';

type Props = Pick<
  Trail,
  'difficulty' | 'distanceKm' | 'climbingMeters' | 'estimatedMinutes'
> & {
  light?: boolean;
};

export function TrailStats({
  difficulty,
  distanceKm,
  climbingMeters,
  estimatedMinutes,
  light,
}: Props) {
  const colorScheme = useColorScheme();
  const valColor = light ? dsColors.yellow : colorScheme === 'dark' ? dsColors.white : dsColors.deep;
  const dimColor = light ? 'rgba(255,255,255,0.5)' : dsColors.terrain;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md }}>
      <DifficultyBadge difficulty={difficulty} light={light} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        <Bike size={14} stroke={valColor} />
        <Text style={{ fontSize: 16, fontFamily: fonts.mono, color: valColor }}>
          {formatDistanceKm(distanceKm)}
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: dimColor }}>|</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        <Mountain size={14} stroke={valColor} />
        <Text style={{ fontSize: 16, fontFamily: fonts.mono, color: valColor }}>
          {formatClimbing(climbingMeters)}
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: dimColor }}>|</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        <Timer size={14} stroke={valColor} />
        <Text style={{ fontSize: 16, fontFamily: fonts.mono, color: valColor }}>
          {formatDuration(estimatedMinutes)}
        </Text>
      </View>
    </View>
  );
}
