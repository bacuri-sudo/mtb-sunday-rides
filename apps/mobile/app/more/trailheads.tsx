import { useMemo } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';

import { QueryStateView } from '@/components/QueryStateView';
import { TrailheadsMap } from '@/components/TrailheadsMap';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { allMeetingPointsQuery } from '@/lib/sanity/queries';
import type { MeetingPoint } from '@/lib/sanity/types';
import { fonts } from '@/constants/Theme';

export default function TrailheadsScreen() {
  const { t } = useI18n();

  const { data, loading, error, refresh, configured } =
    useSanityQuery<MeetingPoint[]>(allMeetingPointsQuery);

  const points = useMemo(
    () =>
      (data ?? [])
        .filter(
          (m) =>
            m.location &&
            typeof m.location.lat === 'number' &&
            typeof m.location.lng === 'number'
        )
        .map((m) => ({
          name: m.shortName ?? '',
          lat: m.location.lat,
          lng: m.location.lng,
        })),
    [data]
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: t('trailheads'),
          headerTitleStyle: { fontFamily: fonts.display },
        }}
      />
      <QueryStateView
        configured={configured}
        loading={loading}
        error={error}
        onRetry={refresh}>
        <View style={{ flex: 1 }}>
          <TrailheadsMap points={points} />
        </View>
      </QueryStateView>
    </>
  );
}