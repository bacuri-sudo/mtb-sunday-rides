import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

/** Flatten style arrays on Pressable (avoids expo-router Slot warnings). */
export function flatStyle(
  ...styles: (StyleProp<ViewStyle> | false | null | undefined)[]
): ViewStyle {
  return StyleSheet.flatten(styles.filter(Boolean)) as ViewStyle;
}
