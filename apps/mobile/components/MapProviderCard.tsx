import { StyleSheet, View } from 'react-native';

import { BodyM, Eyebrow, Small, View as ThemedView } from '@/components/Themed';
import { MapPreview } from '@/components/MapPreview';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';
import { SAMPLE_GPX_URL, type MapProvider } from '@/lib/mapProviders';
import { useColorScheme } from '@/components/useColorScheme';

type Props = {
  provider: MapProvider;
  height?: number;
};

export function MapProviderCard({ provider, height }: Props) {
  const colorScheme = useColorScheme();
  const borderColor = colorScheme === 'dark' ? dsColors.olive : dsColors.ice;

  return (
    <ThemedView style={[styles.card, { borderColor }]}>
      <View style={styles.header}>
        <Eyebrow>{provider.name}</Eyebrow>
        <View
          style={[
            styles.badge,
            provider.needsKey
              ? { backgroundColor: dsColors.yellow }
              : { backgroundColor: dsColors.forest },
          ]}>
          <Small
            style={{
              color: dsColors.deep,
              fontWeight: '700',
              textTransform: 'uppercase',
              fontSize: 10,
            }}>
            {provider.needsKey ? 'needs key' : 'no key'}
          </Small>
        </View>
      </View>
      <Small
        style={{ color: dsColors.terrain, marginBottom: spacing.md }}>
        {provider.vendor} &middot; max z{provider.maxZoom}
      </Small>
      <BodyM style={{ marginBottom: spacing.md }}>{provider.description}</BodyM>
      <MapPreview provider={provider} gpxUrl={SAMPLE_GPX_URL} height={height} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
});
