import { Image } from 'expo-image';
import { View } from 'react-native';

import { Text } from '@/components/Themed';
import { colors as dsColors, fonts } from '@/constants/Theme';

type Props = {
  photoUrl?: string | null;
  name: string;
  height?: number;
};

export function TrailPhoto({ photoUrl, name, height = 180 }: Props) {
  if (!photoUrl) {
    return (
      <View
        style={{
          height,
          backgroundColor: dsColors.ice,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 14, color: dsColors.terrain }}>
          No photo
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: photoUrl }}
      style={{ width: '100%', height }}
      contentFit="cover"
      accessibilityLabel={`Photo of ${name}`}
    />
  );
}
