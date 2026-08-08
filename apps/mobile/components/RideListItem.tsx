import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { TrailStats } from '@/components/TrailStats';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { Text, Label, Display, PillButton } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { formatRideDate } from '@/lib/format';
import { trailSlug } from '@/lib/trail';
import type { Ride } from '@/lib/sanity/types';
import { googleMapsDirectionsUrl } from '@/lib/maps';
import { openUrl } from '@/lib/openUrl';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';

type Props = {
  ride: Ride;
  featured?: boolean;
};

export function RideListItem({ ride, featured }: Props) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const { trail } = ride;
  const slug = trailSlug(trail);

  async function handleQuickNavigate() {
    try {
      await openUrl(googleMapsDirectionsUrl(trail.meetingPoint));
    } catch {
      Alert.alert(t('error'), t('couldNotOpenGoogleMaps'));
    }
  }

  const isDark = colorScheme === 'dark';
  const cardBg = featured
    ? isDark
      ? dsColors.olive
      : dsColors.featuredBg
    : isDark
      ? dsColors.deep
      : dsColors.white;
  const cardBorder = isDark
    ? dsColors.ice
    : featured
      ? dsColors.olive
      : dsColors.ice;
  const textColor = isDark ? dsColors.ice : dsColors.deep;
  const mutedText = isDark ? dsColors.white70 : dsColors.terrain;

  return (
    <Pressable
      onPress={() => router.push(`/trail/${slug}`)}
      style={({ pressed }) => ({
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: radii.lg,
        marginBottom: spacing.md,
        backgroundColor: cardBg,
        borderWidth: 2,
        borderColor: cardBorder,
        gap: spacing.sm,
        ...(featured ? {} : { opacity: 0.75 }),
        ...(pressed ? { opacity: (featured ? 1 : 0.75) * 0.85 } : {}),
      })}>
      {/* Name + date */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <Display
          style={{ fontSize: 22, lineHeight: 28, color: textColor, flex: 1 }}
          numberOfLines={1}>
          {trail.name}
        </Display>
        <View style={{ paddingTop: 4 }}>
          <Label style={{ color: textColor }}>{formatRideDate(ride.date)}</Label>
        </View>
      </View>

      {/* Difficulty */}
      <DifficultyBadge difficulty={trail.difficulty} light={featured} />

      {/* Stats + featured Navigate */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: spacing.sm,
          gap: spacing.md,
        }}>
        <View style={{ flex: 1 }}>
          <TrailStats
            difficulty={trail.difficulty}
            distanceKm={trail.distanceKm}
            climbingMeters={trail.climbingMeters}
            estimatedMinutes={trail.estimatedMinutes}
            light={!isDark}
            showBadge={false}
          />
        </View>

        {featured ? (
          <PillButton
            size="sm"
            variant="primary"
            onPress={handleQuickNavigate}
            icon={<MapPin size={14} color={dsColors.deep} strokeWidth={2.5} />}>
            {t('navigate')}
          </PillButton>
        ) : null}
      </View>

      {/* Notes */}
      {ride.notes ? (
        <Text
          style={{
            fontSize: 14,
            fontStyle: 'italic',
            color: mutedText,
          }}>
          {ride.notes}
        </Text>
      ) : null}
    </Pressable>
  );
}
