import { memo } from 'react';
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
import { colors as dsColors, fonts, radii, shadows, spacing } from '@/constants/Theme';

type Props = {
  trail: Trail;
  compact?: boolean;
};

/**
 * TrailListItem Component
 *
 * Memoized to prevent re-renders when parent list re-renders.
 * Only updates when trail data or compact prop changes.
 */
function TrailListItemComponent({ trail, compact }: Props) {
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
            ...shadows.card,
          },
          pressed && { opacity: 0.9 }
        )
      }
    >
      {!compact ? (
        <View style={{ position: 'relative' }}>
          <TrailPhoto photoUrl={trail.photoUrl} name={trail.name} height={220} />
          <View
            style={{
              position: 'absolute',
              bottom: spacing.md,
              left: spacing.md,
            }}
          >
            <Display
              style={{
                color: dsColors.white,
                textShadowOffset: { width: 2, height: 2 },
                textShadowRadius: 0,
                textShadowColor: dsColors.yellow,
              }}
            >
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
        }}
      >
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
            <MapPin size={12} stroke={dark ? dsColors.white70 : dsColors.terrain} />
            <Text
              style={{
                fontSize: 12,
                color: dark ? dsColors.white70 : dsColors.terrain,
                fontFamily: fonts.mono,
                flex: 1,
              }}
              numberOfLines={1}
            >
              {trail.meetingPointLabel}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

// Memoize with custom comparison to prevent unnecessary re-renders
export const TrailListItem = memo(TrailListItemComponent, (prevProps, nextProps) => {
  // Only re-render if trail ID or compact prop changes
  return prevProps.trail._id === nextProps.trail._id && prevProps.compact === nextProps.compact;
});
