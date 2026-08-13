import { ScrollView } from 'react-native';

import { BodyM, Heading2 } from '@/components/Themed';
import { MapProviderCard } from '@/components/MapProviderCard';
import { colors as dsColors, spacing } from '@/constants/Theme';
import { mapProviders } from '@/lib/mapProviders';

export default function MapsScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing['4xl'] }}>
      <Heading2 style={{ marginBottom: spacing.sm }}>Map providers</Heading2>
      <BodyM style={{ color: dsColors.terrain, marginBottom: spacing.lg }}>
        Comparing satellite imagery providers on the same trail. Pick the one you want.
      </BodyM>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: spacing.lg,
        }}>
        {mapProviders.map((provider) => (
          <MapProviderCard key={provider.id} provider={provider} />
        ))}
      </div>
    </ScrollView>
  );
}
