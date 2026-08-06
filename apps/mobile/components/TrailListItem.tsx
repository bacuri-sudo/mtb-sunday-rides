import { Pressable, Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { TrailPhoto } from '@/components/TrailPhoto';
import { TrailStats } from '@/components/TrailStats';
import { Display } from '@/components/Themed';
import { flatStyle } from '@/lib/styles';
import { trailSlug } from '@/lib/trail';
import type { Trail } from '@/lib/sanity/types';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

type Props = {
  trail: Trail;
  compact?: boolean;
};

export function TrailListItem({ trail, compact }: Props) {
  const router = useRouter();
  const slug = trailSlug(trail);

  return (
    <Pressable
      onPress={() => router.push(`/trail/${slug}`)}
      style={({ pressed }) =>
        flatStyle(
          {
            borderRadius: radii.lg,
            overflow: 'hidden',
            marginBottom: spacing.xl,
            backgroundColor: dsColors.olive,
            borderWidth: 1,
            borderColor: dsColors.olive,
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
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <TrailStats
          difficulty={trail.difficulty}
          distanceKm={trail.distanceKm}
          climbingMeters={trail.climbingMeters}
          estimatedMinutes={trail.estimatedMinutes}
          startTime={trail.startTime}
        />
        {!compact && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} stroke="rgba(255,255,255,0.7)" />
            <Text
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.7)',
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
