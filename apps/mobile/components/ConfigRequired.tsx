import { View } from 'react-native';

import { Heading2, BodyM } from '@/components/Themed';
import { spacing } from '@/constants/Theme';

export function ConfigRequired() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['2xl'],
      }}>
      <Heading2 style={{ marginBottom: spacing.md }}>
        Sanity not configured
      </Heading2>
      <BodyM
        style={{
          textAlign: 'center',
          maxWidth: 320,
        }}>
        Copy apps/mobile/.env.example to .env and set EXPO_PUBLIC_SANITY_PROJECT_ID
        to your Sanity project ID.
      </BodyM>
    </View>
  );
}
