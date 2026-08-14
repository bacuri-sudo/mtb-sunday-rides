import { Fragment, useRef, useState } from 'react';
import { Animated, Linking, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { QueryStateView } from '@/components/QueryStateView';
import { TrailActions } from '@/components/TrailActions';
import { TrailMap } from '@/components/TrailMap';
import { TrailPhoto } from '@/components/TrailPhoto';
import { TrailStats } from '@/components/TrailStats';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { Heading1, ButtonText, BodyLarge } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { trailBySlugQuery } from '@/lib/sanity/queries';
import type { Trail } from '@/lib/sanity/types';
import { colors as dsColors, fonts, radii, shadows, spacing } from '@/constants/Theme';

export default function TrailDetailScreen() {
  const { height: windowHeight } = useWindowDimensions();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const slugValue = typeof slug === 'string' ? slug : '';
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const { t } = useI18n();
  const headerMuted = dark ? dsColors.white70 : dsColors.terrain;
  const coverHeight = Math.round(windowHeight * 0.35);
  const titleBarHeight = 56;
  const titleFadeRange = 24;
  const insets = useSafeAreaInsets();
  const actionBarHeight = 52 + spacing.sm + spacing.md + insets.bottom;
  const [scrollY] = useState(() => new Animated.Value(0));
  const titleBarOpacity = scrollY.interpolate({
    inputRange: [0, coverHeight, coverHeight + titleFadeRange],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  });
  // Web only: while the cover exits and the header fades in, hold the whole
  // content block in place (whole screen pauses); once the image is fully out
  // and the header fully visible, release it back to normal in-flow scrolling.
  // The counter-translate is applied synchronously in the scroll handler (not
  // via the JS Animated driver) so the map stays perfectly still — a rAF-batched
  // transform would lag one frame behind the native scroll and visibly shake.
  const titleDoneScroll = coverHeight + titleFadeRange;
  const pinStartScroll = Math.max(coverHeight - titleBarHeight, 0);
  const releaseEndScroll = titleDoneScroll + titleBarHeight;
  const maxHold = titleFadeRange + titleBarHeight;
  const contentRef = useRef<HTMLDivElement | null>(null);
  const contentTranslateFor = (s: number) => {
    if (s <= pinStartScroll) return 0;
    if (s < titleDoneScroll) return Math.min(s - pinStartScroll, maxHold);
    if (s < releaseEndScroll) return maxHold - (s - titleDoneScroll);
    return 0;
  };

  const { data, loading, error, refresh, configured } = useSanityQuery<Trail | null>(
    trailBySlugQuery,
    { slug: slugValue },
    { enabled: Boolean(slugValue) }
  );
  const gpxUrl = data?.gpxUrl ?? null;

  if (!slugValue) {
    return (
      <>
        <Stack.Screen options={{ title: t('trail') }} />
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: spacing['2xl'],
          }}>
          <Heading1>{t('trailNotFound')}</Heading1>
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
            <Heading1>{t('trailNotFound')}</Heading1>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ paddingBottom: actionBarHeight + spacing.md }}
              onScroll={(e) => {
                const s = e.nativeEvent.contentOffset.y;
                scrollY.setValue(s);
                const el = contentRef.current;
                if (Platform.OS === 'web' && el) {
                  el.style.transform = `translate3d(0, ${contentTranslateFor(s)}px, 0)`;
                }
              }}
              scrollEventThrottle={16}>
            <TrailPhoto photoUrl={data.photoUrl} name={data.name} height={coverHeight} overlay zIndex={12} />

            {/* Sticky title bar (Figma 189:3076): background always visible, overlaps the cover bottom; only the title fades in (parallax) once the cover scrolls out */}
            <View
              style={{
                height: titleBarHeight,
                marginTop: -titleBarHeight,
                backgroundColor: dark ? dsColors.olive : dsColors.ice,
                justifyContent: 'center',
                paddingLeft: 52,
                paddingRight: spacing.lg,
                ...(Platform.OS === 'web'
                  ? ({ position: 'sticky', top: 0, zIndex: 11 } as object)
                  : {}),
              }}>
              <Animated.View style={{ opacity: titleBarOpacity }}>
                <Heading1
                  numberOfLines={1}
                  style={{
                    color: dark ? dsColors.white : dsColors.deep,
                    transform: [{ translateY: 4 }],
                  }}>
                  {data.name}
                </Heading1>
              </Animated.View>
            </View>

            {/* Trail header card: themed bg, badge on top, sticky below the title bar on web */}
            <View
              style={{
                backgroundColor: dark ? dsColors.olive : dsColors.ice,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
                gap: 10,
                borderBottomLeftRadius: 18,
                borderBottomRightRadius: 18,
                ...(Platform.OS === 'web'
                  ? ({ position: 'sticky', top: titleBarHeight, zIndex: 10 } as object)
                  : {}),
              }}>
              <DifficultyBadge difficulty={data.difficulty} />
              <View style={{ gap: 6 }}>
                <View style={{ paddingHorizontal: 4 }}>
                  <TrailStats
                    difficulty={data.difficulty}
                    distanceKm={data.distanceKm}
                    climbingMeters={data.climbingMeters}
                    estimatedMinutes={data.estimatedMinutes}
                    startTime={data.startTime}
                    showBadge={false}
                  />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <View style={{ paddingHorizontal: 2, paddingVertical: 4 }}>
                    <MapPin size={12} stroke={headerMuted} />
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      lineHeight: 18,
                      color: headerMuted,
                      fontFamily: fonts.mono,
                      flex: 1,
                    }}
                    numberOfLines={1}>
                    {data.meetingPointLabel}
                  </Text>
                </View>
              </View>
            </View>

            <View
              ref={(node) => {
                contentRef.current = node ? (node as unknown as HTMLDivElement) : null;
              }}
              style={{
                ...(Platform.OS === 'web'
                  ? ({ willChange: 'transform' } as object)
                  : {}),
              }}>
              <View style={{ padding: spacing.lg, gap: spacing['2xl'] }}>
                {/* Section: Route map */}
                {gpxUrl && <TrailMap gpxUrl={gpxUrl} />}

                {/* Section: Description */}
                <View>
                  <BodyLarge style={{ marginBottom: spacing.lg }}>
                    <LinkedText text={data.description} />
                  </BodyLarge>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Fixed action bar: always visible at the bottom of the page */}
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 72 + insets.bottom,
              backgroundColor: dark ? dsColors.olive : dsColors.white,
              borderTopWidth: 1,
              borderTopColor: dsColors.ice,
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md,
              paddingBottom: spacing.sm + insets.bottom,
              boxSizing: 'border-box',
              ...(Platform.OS === 'web'
                ? ({ boxShadow: shadows.bar.boxShadow } as object)
                : {}),
            }}>
            <TrailActions
              meetingPoint={data.meetingPoint}
              wikilocUrl={data.wikilocUrl}
              gpxUrl={data.gpxUrl}
              gpxFilename={data.gpxFilename}
            />
          </View>
          </View>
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
        backgroundColor: dsColors.white60,
        borderRadius: radii.md,
        marginLeft: spacing.sm,
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        ...(Platform.OS === 'web' ? { backdropFilter: 'blur(20px)' as any } : {}),
      }}>
      <ButtonText style={{ color: dsColors.deep, fontSize: 16 }}>←</ButtonText>
    </Pressable>
  );
}
