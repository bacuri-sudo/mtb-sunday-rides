import { useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { flatStyle } from '@/lib/styles';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

function ClearButton({
  onPress,
  dark,
}: {
  onPress: () => void;
  dark: boolean;
}) {
  if (Platform.OS !== 'web') {
    return (
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Clear search"
        style={({ pressed }) =>
          flatStyle({
            width: 26,
            height: 26,
            borderRadius: radii.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: dark ? dsColors.olive : dsColors.ice,
            transform: pressed ? [{ scale: 0.9 }] : [],
          })
        }>
        <X size={16} color={dark ? dsColors.white : dsColors.deep} />
      </Pressable>
    );
  }

  return (
    <div
      onClick={onPress}
      role="button"
      aria-label="Clear search"
      style={{
        width: 26,
        height: 26,
        borderRadius: radii.full,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: dark ? dsColors.olive : dsColors.ice,
        cursor: 'pointer',
        flexShrink: 0,
      }}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={dark ? dsColors.white : dsColors.deep}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </div>
  );
}

export function TrailSearchInput({ value, onChangeText, placeholder }: Props) {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const [focused, setFocused] = useState(false);
  const expanded = focused || value.length > 0;

  const borderColor = dark ? dsColors.olive : dsColors.ice;
  const iconColor = dark ? dsColors.white60 : dsColors.terrain;

  if (!expanded) {
    return (
      <Pressable
        onPress={() => setFocused(true)}
        accessibilityRole="button"
        accessibilityLabel={placeholder}
        style={({ pressed }) =>
          flatStyle({
            width: 38,
            height: 38,
            borderRadius: radii.full,
            borderWidth: 1,
            borderColor,
            backgroundColor: 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            transform: pressed ? [{ scale: 0.95 }] : [],
          })
        }>
        <Search size={16} color={iconColor} />
      </Pressable>
    );
  }

  const handleClear = () => {
    onChangeText('');
    setFocused(false);
  };

  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        borderWidth: 1,
        borderColor,
        borderRadius: radii.full,
        paddingLeft: spacing.md,
        paddingRight: value.length > 0 ? spacing.xs : spacing.md,
        height: 38,
      }}>
      <Search size={16} color={iconColor} />
      <TextInput
        autoFocus
        style={{
          flex: 1,
          minWidth: 0,
          fontFamily: fonts.mono,
          fontSize: Platform.OS === 'web' ? 16 : 12,
          color: dark ? dsColors.white : dsColors.deep,
          paddingVertical: 0,
          ...(Platform.OS === 'web'
            ? { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' } as object
            : {}),
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={dark ? dsColors.white60 : dsColors.terrain}
        autoCapitalize="none"
        autoCorrect={false}
        onBlur={() => {
          if (value.length === 0) setFocused(false);
        }}
      />
      {value.length > 0 && <ClearButton onPress={handleClear} dark={dark} />}
    </View>
  );
}