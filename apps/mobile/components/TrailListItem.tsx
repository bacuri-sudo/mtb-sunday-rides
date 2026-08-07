import { Pressable, Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { TrailPhoto } from '@/components/TrailPhoto';
import { TrailStats } from '@/components/TrailStats';
import { Display, Heading3 } from '@/components/Themed';
import { flatStyle } from '@/lib/styles';
import { difficultyConfig, trailSlug } from '@/lib/trail';
import type { Trail } from '@/lib/sanity/types';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

type Props = {
  trail: Trail;
  compact?: boolean;
};

export function TrailListItem({ trail, compact }: Props) {
  const router = useRouter();
  const slug = trailSlug(trail);
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';

  return (
    <Pressable
      onPress={() => router.push(`/trail/${slug}`)}
      style={({ pressed }) =>
        flatStyle(
          {
            borderRadius: radii.lg,
            overflow: 'hidden',
            marginBottom: spacing.xl,
            backgroundColor: dark ? dsColors.olive : dsColors.white,
            borderWidth: 1,
            borderColor: dark ? dsColors.olive : dsColors.ice,
            boxShadow: '0 2px 8px 0 rgba(0,0,0,0.04)',
            elevation: 2,
          },
          pressed && { opacity: 0.9 }
        )
      }>
      {!compact ? (
        <View style={{ position: 'relative' }}>
          <TrailPhoto photoUrl={trail.photoUrl} name={trail.name} height={220} />
          <View
            style={{
              position: 'absolute',
              bottom: spacing.md,
              left: spacing.md,
            }}>
            <Display
              style={{
                color: '#fff',
                textShadowOffset: { width: 2, height: 2 },
                textShadowRadius: 0,
                textShadowColor: dsColors.yellow,
              }}>
              {trail.name}
            </Display>
          </View>
        </View>
      ) : (
        <Heading3>{trail.name}</Heading3>
      )}
      <View
        style={{
          padding: spacing.md,
          gap: spacing.sm,
          borderTopWidth: 4,
          borderTopColor: difficultyConfig[trail.difficulty].color,
        }}>
        <TrailStats
          difficulty={trail.difficulty}
          distanceKm={trail.distanceKm}
          climbingMeters={trail.climbingMeters}
          estimatedMinutes={trail.estimatedMinutes}
          startTime={trail.startTime}
          showBadge={false}
        />
        {!compact && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} stroke={dark ? 'rgba(255,255,255,0.7)' : dsColors.terrain} />
            <Text
              style={{
                fontSize: 12,
                color: dark ? 'rgba(255,255,255,0.7)' : dsColors.terrain,
                fontFamily: fonts.mono,
                flex: 1,
              }}
              numberOfLines={1}>
              {trail.meetingPointLabel}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
