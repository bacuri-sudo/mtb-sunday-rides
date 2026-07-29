import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';

import { TrailStats } from '@/components/TrailStats';
import { Text, Label, ButtonText, Display } from '@/components/Themed';
import { formatRideDate, formatRideDateShort } from '@/lib/format';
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
  const { trail } = ride;
  const slug = trailSlug(trail);

  function openTrail() {
    router.push(`/trail/${slug}`);
  }

  async function handleQuickNavigate() {
    try {
      await openUrl(googleMapsDirectionsUrl(trail.meetingPoint));
    } catch {
      Alert.alert('Error', 'Could not open Google Maps.');
    }
  }

  const cardBg = featured ? dsColors.yellow : dsColors.white;
  const cardBorder = featured ? dsColors.yellow : dsColors.ice;
  const textColor = featured ? dsColors.deep : dsColors.deep;
  const mutedText = featured ? dsColors.deep : dsColors.terrain;

  return (
    <View
      style={{
        padding: spacing.lg,
        borderRadius: radii.lg,
        marginBottom: spacing.md,
        backgroundColor: cardBg,
        borderWidth: 1,
        borderColor: cardBorder,
        gap: spacing.sm,
        ...(featured && {
          boxShadow: `0 8px 20px 0 ${dsColors.yellow}40`,
          elevation: 8,
        }),
      }}>
      {/* Date */}
      <Label style={{ color: featured ? dsColors.deep : dsColors.yellow }}>
        {featured ? formatRideDate(ride.date) : formatRideDateShort(ride.date)}
      </Label>

      {/* Trail name */}
      <Pressable onPress={openTrail}>
        <Display
          style={{ fontSize: 22, lineHeight: 28, color: textColor }}>
          {trail.name}
        </Display>
      </Pressable>

      {/* Stats */}
      <TrailStats
        difficulty={trail.difficulty}
        distanceKm={trail.distanceKm}
        climbingMeters={trail.climbingMeters}
        estimatedMinutes={trail.estimatedMinutes}
        light={featured}
      />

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

      {/* Action buttons */}
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
        {/* Drive to trailhead */}
        <Pressable
          style={({ pressed }) => ({
            flex: 1,
            backgroundColor: featured ? dsColors.deep : dsColors.yellow,
            paddingVertical: 12,
            borderRadius: radii.full,
            alignItems: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
          onPress={handleQuickNavigate}>
          <ButtonText
            style={{ color: featured ? dsColors.yellow : dsColors.deep }}>
            Navigate
          </ButtonText>
        </Pressable>

        {/* Trail details */}
        <Pressable
          style={({ pressed }) => ({
            flex: 1,
            borderWidth: 1,
            borderColor: featured ? dsColors.deep : dsColors.yellow,
            paddingVertical: 12,
            borderRadius: radii.full,
            alignItems: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
          onPress={openTrail}>
          <ButtonText style={{ color: textColor }}>Details</ButtonText>
        </Pressable>
      </View>
    </View>
  );
}
