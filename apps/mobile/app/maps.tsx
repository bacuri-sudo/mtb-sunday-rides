import { ScrollView, StyleSheet } from 'react-native';

import { BodyM, Heading2 } from '@/components/Themed';
import { MapProviderCard } from '@/components/MapProviderCard';
import { colors as dsColors, spacing } from '@/constants/Theme';
import { mapProviders } from '@/lib/mapProviders';

export default function MapsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Heading2 style={{ marginBottom: spacing.sm }}>Map providers</Heading2>
      <BodyM style={{ color: dsColors.terrain, marginBottom: spacing.lg }}>
        Comparing satellite imagery providers on the same trail. Pick the one you want.
      </BodyM>
      {mapProviders.map((provider) => (
        <MapProviderCard key={provider.id} provider={provider} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
});
