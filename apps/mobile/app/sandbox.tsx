import { ScrollView, StyleSheet, View as RNView } from 'react-native';

import { BodyM, BodyLarge, ButtonText, Display, Eyebrow, Heading1, Heading2, Heading3, Label, NavText, PillButton, Small, Text, View } from '@/components/Themed';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import {
  colors as dsColors,
  spacing,
  radii,
  shadows,
  fonts,
  appColors,
} from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

function SectionTitle({ children }: { children: string }) {
  return (
    <Heading2 style={{ marginBottom: spacing.md, marginTop: spacing.xl }}>
      {children}
    </Heading2>
  );
}

function Divider() {
  const colorScheme = useColorScheme();
  const borderColor = colorScheme === 'dark' ? dsColors.olive : dsColors.ice;
  return <RNView style={{ height: 1, backgroundColor: borderColor, marginVertical: spacing.lg }} />;
}

function Swatch({ color, name }: { color: string; name: string }) {
  return (
    <RNView style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm }}>
      <RNView style={{ width: 48, height: 48, borderRadius: radii.md, backgroundColor: color, borderWidth: color === dsColors.white ? 1 : 0, borderColor: dsColors.ice }} />
      <RNView>
        <Text style={{ fontFamily: fonts.monoBold, fontSize: 12 }}>{name}</Text>
        <Small style={{ color: dsColors.terrain }}>{color}</Small>
      </RNView>
    </RNView>
  );
}

function SpacingSample({ name, value }: { name: string; value: number }) {
  return (
    <RNView style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm }}>
      <Text style={{ fontFamily: fonts.monoBold, fontSize: 12, width: 48 }}>{name}</Text>
      <Text style={{ fontSize: 12, color: dsColors.terrain, width: 32 }}>{value}px</Text>
      <RNView style={{ flex: 1, height: 20, justifyContent: 'center' }}>
        <RNView style={{ height: 8, width: value, borderRadius: 4, backgroundColor: dsColors.yellow, opacity: 0.6 }} />
      </RNView>
    </RNView>
  );
}

function RadiusSample({ name, value }: { name: string; value: number }) {
  return (
    <RNView style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm }}>
      <Text style={{ fontFamily: fonts.monoBold, fontSize: 12, width: 48 }}>{name}</Text>
      <Text style={{ fontSize: 12, color: dsColors.terrain, width: 48 }}>{value === 9999 ? 'full' : `${value}px`}</Text>
      <RNView style={{ width: 60, height: 36, borderRadius: value === 9999 ? 18 : value, backgroundColor: dsColors.yellow }} />
    </RNView>
  );
}

function ShadowSample({ name, shadow }: { name: string; shadow: { boxShadow: string; elevation: number } }) {
  return (
    <RNView style={{ marginBottom: spacing.md }}>
      <Text style={{ fontFamily: fonts.monoBold, fontSize: 12 }}>{name}</Text>
      <Small style={{ color: dsColors.terrain, marginBottom: spacing.sm }}>{shadow.boxShadow} · elevation {shadow.elevation}</Small>
      <RNView style={{ width: '100%', height: 48, borderRadius: radii.md, backgroundColor: dsColors.yellow, opacity: 0.85, ...shadow }} />
    </RNView>
  );
}

export default function SandboxScreen() {
  const colorScheme = useColorScheme();
  const currentAppColors = appColors[colorScheme];

  const backgroundColor = currentAppColors.background;

  return (
    <ScrollView style={{ backgroundColor }} contentContainerStyle={styles.container}>
      <Display>Sandbox</Display>
      <BodyM style={{ color: dsColors.terrain, marginBottom: spacing.lg }}>
        Design system reference. Changes to Theme.ts reflect here.
      </BodyM>
      <Divider />

      <SectionTitle>Colors</SectionTitle>
      {Object.entries(dsColors).map(([name, hex]) => (
        <Swatch key={name} name={name} color={hex} />
      ))}
      <Divider />

      <SectionTitle>{`App Theme Colors (${colorScheme})`}</SectionTitle>
      {Object.entries(currentAppColors).map(([name, hex]) => (
        <Swatch key={name} name={name} color={hex} />
      ))}
      <Divider />

      <SectionTitle>Typography</SectionTitle>
      <View style={{ gap: spacing.md }}>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Display · Staatliches 56/62</Small>
          <Display>Display text</Display>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Heading1 · Staatliches 36/41</Small>
          <Heading1>Heading 1</Heading1>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Heading2 · Staatliches 24/29</Small>
          <Heading2>Heading 2</Heading2>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Heading3 · Staatliches 18/23</Small>
          <Heading3>Heading 3</Heading3>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>BodyLarge · Space Mono 16/26</Small>
          <BodyLarge>Large body text for paragraphs and descriptions.</BodyLarge>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>BodyM · Space Mono 14/22</Small>
          <BodyM>Standard body text used across the app.</BodyM>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Small · Space Mono 12/18</Small>
          <Small>Small / meta text for secondary info.</Small>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Label · Space Mono 10/14 uppercase · 0.8 spacing</Small>
          <Label>Label text</Label>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>Eyebrow · Space Mono 10/14 uppercase · 1.2 spacing</Small>
          <Eyebrow>Eyebrow text</Eyebrow>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>ButtonText · Space Mono 12/12 uppercase bold · 0.8 spacing</Small>
          <ButtonText>Button text</ButtonText>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain }}>NavText · Space Mono 13/18</Small>
          <NavText>Navigation link text</NavText>
        </RNView>
      </View>
      <Divider />

      <SectionTitle>Spacing Scale</SectionTitle>
      {Object.entries(spacing).map(([name, value]) => (
        <SpacingSample key={name} name={name} value={value} />
      ))}
      <Divider />

      <SectionTitle>Border Radii</SectionTitle>
      {Object.entries(radii).map(([name, value]) => (
        <RadiusSample key={name} name={name} value={value} />
      ))}
      <Divider />

      <SectionTitle>Shadows</SectionTitle>
      {Object.entries(shadows).map(([name, shadow]) => (
        <ShadowSample key={name} name={name} shadow={shadow} />
      ))}
      <Divider />

      <SectionTitle>Buttons</SectionTitle>
      <RNView style={{ gap: spacing.md }}>
        <RNView>
          <Small style={{ color: dsColors.terrain, marginBottom: spacing.xs }}>Primary</Small>
          <PillButton variant="primary">Primary Action</PillButton>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain, marginBottom: spacing.xs }}>Secondary</Small>
          <PillButton variant="secondary">Secondary Action</PillButton>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain, marginBottom: spacing.xs }}>Ghost</Small>
          <PillButton variant="ghost">Ghost Action</PillButton>
        </RNView>
        <RNView>
          <Small style={{ color: dsColors.terrain, marginBottom: spacing.xs }}>Disabled</Small>
          <PillButton variant="primary" disabled>Disabled Button</PillButton>
        </RNView>
      </RNView>
      <Divider />

      <SectionTitle>Difficulty Badges</SectionTitle>
      <RNView style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {(['easy', 'easy-medium', 'medium', 'medium-hard', 'hard', 'extreme'] as const).map((d) => (
          <DifficultyBadge key={d} difficulty={d} />
        ))}
      </RNView>
      <Divider />

      <SectionTitle>Fonts</SectionTitle>
      {Object.entries(fonts).map(([name, value]) => (
        <RNView key={name} style={{ marginBottom: spacing.xs }}>
          <Text style={{ fontFamily: fonts.monoBold, fontSize: 12 }}>{name}</Text>
          <Small style={{ color: dsColors.terrain }}>{value}</Small>
        </RNView>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing['5xl'],
  },
});
