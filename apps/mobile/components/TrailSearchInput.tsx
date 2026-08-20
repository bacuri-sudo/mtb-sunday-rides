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

  return (
    <View
      style={{
        flex: 1,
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
      {value.length > 0 && (
        <Pressable
          onPress={() => {
            onChangeText('');
            setFocused(false);
          }}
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
              backgroundColor: dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
              transform: pressed ? [{ scale: 0.9 }] : [],
            })
          }>
          <X size={16} color={dark ? dsColors.white : dsColors.deep} />
        </Pressable>
      )}
    </View>
  );
}