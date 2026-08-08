import { View, Text } from 'react-native';

import {
  formatClimbCompact,
  formatDistanceKm,
  formatDuration,
} from '@/lib/format';
import type { Trail } from '@/lib/sanity/types';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, fonts, spacing } from '@/constants/Theme';

type Props = Pick<
  Trail,
  'difficulty' | 'distanceKm' | 'climbingMeters' | 'estimatedMinutes'
> & {
  startTime?: string;
  light?: boolean;
  showBadge?: boolean;
};

function StatItem({
  label,
  value,
  labelColor,
  valueColor,
}: {
  label: string;
  value: string;
  labelColor: string;
  valueColor: string;
}) {
  return (
    <View style={{ flexDirection: 'column' }}>
      <Text
        style={{
          fontSize: 10,
          color: labelColor,
          fontFamily: fonts.mono,
        }}>
        {label}
      </Text>
      <Text
        style={{
          fontSize: 16,
          lineHeight: 20,
          color: valueColor,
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
  showBadge = true,
}: Props) {
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const start = startTime ?? DEFAULT_START_TIME;
  const labelColor = light
    ? dsColors.terrain
    : colorScheme === 'dark'
      ? dsColors.white70
      : dsColors.terrain;
  const valueColor = light
    ? dsColors.deep
    : colorScheme === 'dark'
      ? dsColors.white
      : dsColors.deep;

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.lg,
      }}>
      {showBadge && <DifficultyBadge difficulty={difficulty} light={light} />}
      <StatItem label={t('distance')} value={formatDistanceKm(distanceKm)} labelColor={labelColor} valueColor={valueColor} />
      <Divider />
      <StatItem label={t('climb')} value={formatClimbCompact(climbingMeters)} labelColor={labelColor} valueColor={valueColor} />
      <Divider />
      <StatItem label={t('start')} value={start} labelColor={labelColor} valueColor={valueColor} />
      <Divider />
      <StatItem label={t('eta')} value={formatDuration(estimatedMinutes)} labelColor={labelColor} valueColor={valueColor} />
    </View>
  );
}
