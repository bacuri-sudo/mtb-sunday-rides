import { Pressable, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { TrailPhoto } from '@/components/TrailPhoto';
import { TrailStats } from '@/components/TrailStats';
import { Heading3, Small } from '@/components/Themed';
import { flatStyle } from '@/lib/styles';
import { trailSlug } from '@/lib/trail';
import type { Trail } from '@/lib/sanity/types';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';

type Props = {
  trail: Trail;
  compact?: boolean;
};

export function TrailListItem({ trail, compact }: Props) {
  const router = useRouter();
  const slug = trailSlug(trail);
  const colorScheme = useColorScheme();

  return (
    <Pressable
      onPress={() => router.push(`/trail/${slug}`)}
      style={({ pressed }) =>
        flatStyle(
          {
            borderRadius: radii.lg,
            overflow: 'hidden',
            marginBottom: spacing.xl,
            backgroundColor: colorScheme === 'dark' ? dsColors.olive : dsColors.white,
            borderWidth: 1,
            borderColor: colorScheme === 'dark' ? dsColors.olive : dsColors.ice,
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
            <Heading3 style={{ color: '#fff' }}>{trail.name}</Heading3>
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
        />
        {!compact && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} stroke={dsColors.terrain} />
            <Small
              style={{ opacity: 0.7, flex: 1 }}
              numberOfLines={1}>
              {trail.meetingPointLabel}
            </Small>
          </View>
        )}
      </View>
    </Pressable>
  );
}
