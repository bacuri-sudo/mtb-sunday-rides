import { Link, Stack } from 'expo-router';

import { View, PillButton, Display } from '@/components/Themed';
import { spacing } from '@/constants/Theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.xl,
        }}>
        <Display style={{ marginBottom: spacing.md }}>
          This screen doesn&apos;t exist.
        </Display>

        <Link href="/" asChild>
          <PillButton variant="primary">Go to home screen</PillButton>
        </Link>
      </View>
    </>
  );
}
