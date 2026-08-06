import { View, Text } from 'react-native';

import {
  formatClimbCompact,
  formatDistanceKm,
  formatDuration,
} from '@/lib/format';
import type { Trail } from '@/lib/sanity/types';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { colors as dsColors, fonts, spacing } from '@/constants/Theme';

type Props = Pick<
  Trail,
  'difficulty' | 'distanceKm' | 'climbingMeters' | 'estimatedMinutes'
> & {
  startTime?: string;
  light?: boolean;
};

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'column' }}>
      <Text
        style={{
          fontSize: 10,
          color: 'rgba(255,255,255,0.7)',
          fontFamily: fonts.mono,
        }}>
        {label}
      </Text>
      <Text
        style={{
          fontSize: 16,
          lineHeight: 20,
          color: '#fff',
          fontFamily: fonts.mono,
        }}>
        {value}
      </Text>
    </View>
  );
}

function Divider() {
  return (
    <View
      style={{ width: 1, height: 26, backgroundColor: dsColors.terrain }}
    />
  );
}

const DEFAULT_START_TIME = '08:00';

export function TrailStats({
  difficulty,
  distanceKm,
  climbingMeters,
  estimatedMinutes,
  startTime,
  light,
}: Props) {
  const start = startTime ?? DEFAULT_START_TIME;

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.lg,
      }}>
      <DifficultyBadge difficulty={difficulty} light={light} />
      <StatItem label="Distance" value={formatDistanceKm(distanceKm)} />
      <Divider />
      <StatItem label="Climb" value={formatClimbCompact(climbingMeters)} />
      <Divider />
      <StatItem label="Start" value={start} />
      <Divider />
      <StatItem label="ETA" value={formatDuration(estimatedMinutes)} />
    </View>
  );
}
