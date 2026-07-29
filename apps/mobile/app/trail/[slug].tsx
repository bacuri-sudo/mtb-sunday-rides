import { Fragment } from 'react';
import { Linking, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { QueryStateView } from '@/components/QueryStateView';
import { TrailActions } from '@/components/TrailActions';
import { TrailPhoto } from '@/components/TrailPhoto';
import { TrailStats } from '@/components/TrailStats';
import { Display, Heading1, ButtonText, BodyLarge } from '@/components/Themed';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { trailBySlugQuery } from '@/lib/sanity/queries';
import type { Trail } from '@/lib/sanity/types';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';

export default function TrailDetailScreen() {
  const { height: windowHeight } = useWindowDimensions();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const slugValue = typeof slug === 'string' ? slug : '';

  const { data, loading, error, refresh, configured } = useSanityQuery<Trail | null>(
    trailBySlugQuery,
    { slug: slugValue },
    { enabled: Boolean(slugValue) }
  );

  if (!slugValue) {
    return (
      <>
        <Stack.Screen options={{ title: 'Trail' }} />
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: spacing['2xl'],
          }}>
          <Heading1>Trail not found</Heading1>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerTransparent: true,
          headerBackground: () => null,
          headerLeft: () => <BackButton />,
        }}
      />
      <QueryStateView
        configured={configured}
        loading={loading}
        error={error}
        onRetry={refresh}>
        {!data ? (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              padding: spacing['2xl'],
            }}>
            <Heading1>Trail not found</Heading1>
          </View>
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
            <TrailPhoto photoUrl={data.photoUrl} name={data.name} height={Math.round(windowHeight * 0.35)} />

            {/* Full-width dark green header card */}
            <View
              style={{
                backgroundColor: '#2d6a4f',
                padding: spacing.lg,
                gap: spacing.xs,
              }}>
              <Display
                style={{ fontSize: 32, lineHeight: 38, color: '#fff' }}>
                {data.name}
              </Display>
              <TrailStats
                difficulty={data.difficulty}
                distanceKm={data.distanceKm}
                climbingMeters={data.climbingMeters}
                estimatedMinutes={data.estimatedMinutes}
                light
              />
            </View>

            <View style={{ padding: spacing.lg, gap: spacing.md }}>
              {/* Section: Meeting point */}
              <View style={{ marginTop: spacing.sm }}>
                <View
                  style={{
                    backgroundColor: dsColors.yellow,
                    alignSelf: 'flex-start',
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xs,
                    borderRadius: radii.sm,
                    marginBottom: spacing.sm,
                  }}>
                  <ButtonText style={{ color: dsColors.deep }}>
                    Meeting point
                  </ButtonText>
                </View>
                <BodyLarge style={{ marginBottom: spacing.sm }}>
                  {data.meetingPointLabel}
                </BodyLarge>
                {data.startTime && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                    <ButtonText style={{ color: dsColors.yellow }}>Start:</ButtonText>
                    <BodyLarge>{data.startTime}</BodyLarge>
                  </View>
                )}
              </View>

              {/* Section: Description */}
              <View>
                <View
                  style={{
                    backgroundColor: dsColors.yellow,
                    alignSelf: 'flex-start',
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xs,
                    borderRadius: radii.sm,
                    marginBottom: spacing.sm,
                  }}>
                  <ButtonText style={{ color: dsColors.deep }}>
                    Description
                  </ButtonText>
                </View>
                <BodyLarge style={{ marginBottom: spacing.lg }}>
                  <LinkedText text={data.description} />
                </BodyLarge>
              </View>

              <View style={{ marginTop: spacing.sm }}>
                <TrailActions
                  meetingPoint={data.meetingPoint}
                  meetingPointLabel={data.meetingPointLabel}
                  wikilocUrl={data.wikilocUrl}
                  gpxUrl={data.gpxUrl}
                  gpxFilename={data.gpxFilename}
                />
              </View>
            </View>
          </ScrollView>
        )}
      </QueryStateView>
    </>
  );
}

const urlRegex = /https?:\/\/[^\s]+|www\.[^\s]+/g;

function LinkedText({ text }: { text: string }) {
  const parts = text.split(urlRegex);
  const matches = text.match(urlRegex) ?? [];
  return (
    <Fragment>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {matches[i] && (
            <Text
              style={{ textDecorationLine: 'underline', color: dsColors.yellow }}
              onPress={() => Linking.openURL(matches[i].startsWith('http') ? matches[i] : `https://${matches[i]}`)}>
              {matches[i]}
            </Text>
          )}
        </Fragment>
      ))}
    </Fragment>
  );
}

function BackButton() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.back()}
      hitSlop={8}
      style={{
        backgroundColor: 'rgba(255,255,255,0.6)',
        borderRadius: radii.md,
        marginLeft: spacing.sm,
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        ...(Platform.OS === 'web' ? { backdropFilter: 'blur(20px)' as any } : {}),
      }}>
      <ButtonText style={{ color: dsColors.deep, fontSize: 20 }}>←</ButtonText>
    </Pressable>
  );
}
