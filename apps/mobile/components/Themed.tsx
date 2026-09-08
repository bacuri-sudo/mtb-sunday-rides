/**
 * Santa Rita Design System — Themed Components
 * Light/Dark mode aware Text and View with typography presets.
 */
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text as DefaultText,
  View as DefaultView,
  type PressableProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useColorScheme } from './useColorScheme';

import Colors from '@/constants/Colors';
import { fonts, radii, typography, colors as dsColors } from '@/constants/Theme';

type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = ThemeProps & DefaultText['props'];
export type ViewProps = ThemeProps & DefaultView['props'];

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  const theme = useColorScheme();
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}

// ─── Base Themed Text ─────────────────────────────────────────────────────
export function Text(props: TextProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return <DefaultText style={[{ color, fontFamily: fonts.mono }, style]} {...otherProps} />;
}

// ─── Base Themed View ─────────────────────────────────────────────────────
export function View(props: ViewProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return <DefaultView style={[{ backgroundColor }, style]} {...otherProps} />;
}

// ─── Typography Preset Components ─────────────────────────────────────────

type TypographyProps = TextProps & {
  color?: string;
};

function createTypographyComponent(
  preset: (typeof typography)[keyof typeof typography],
  colorKey: keyof typeof Colors.light & keyof typeof Colors.dark = 'text'
) {
  return function TypographyComponent({
    style,
    color,
    lightColor,
    darkColor,
    ...props
  }: TypographyProps) {
    const themeColor = useThemeColor({ light: lightColor, dark: darkColor }, colorKey);
    const presetStyle: TextStyle = {
      fontFamily: preset.fontFamily,
      fontSize: preset.fontSize,
      lineHeight: preset.lineHeight,
      fontWeight: preset.fontWeight,
      letterSpacing: preset.letterSpacing,
      textTransform: preset.textTransform,
      color: themeColor,
    };
    return (
      <DefaultText
        style={[presetStyle, color ? { color } : undefined, style as TextStyle]}
        {...props}
      />
    );
  };
}

// ─── Display / Heading: Staatliches ───────────────────────────────────────
export const Display = createTypographyComponent(typography.display);
export const Heading1 = createTypographyComponent(typography.h1);
export const Heading2 = createTypographyComponent(typography.h2);
export const Heading3 = createTypographyComponent(typography.h3);

// ─── Body text: Space Mono ────────────────────────────────────────────────
export const BodyLarge = createTypographyComponent(typography.bodyLarge, 'body');
export const BodyM = createTypographyComponent(typography.body, 'body');
export const Small = createTypographyComponent(typography.small, 'body');

// ─── Label (uppercase, spaced) ────────────────────────────────────────────
export const Label = createTypographyComponent(typography.label);
export const Eyebrow = createTypographyComponent(typography.eyebrow);

// ─── Button text ──────────────────────────────────────────────────────────
export const ButtonText = createTypographyComponent(typography.button);

// ─── Nav link text ─────────────────────────────────────────────────────────
export const NavText = createTypographyComponent(typography.nav);

// ─── Pill Button component ────────────────────────────────────────────────
type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'sm';

type ButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
  style?: ViewStyle;
  children: string;
};

const buttonBase: ViewStyle = {
  flexDirection: 'row',
  paddingVertical: 14,
  paddingHorizontal: 32,
  borderRadius: radii.full,
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};

const buttonSizes: Record<ButtonSize, ViewStyle> = {
  md: {},
  sm: {
    height: 38,
    paddingVertical: 0,
    paddingHorizontal: 24,
  },
};

const buttonVariants: Record<ButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: dsColors.yellow,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: dsColors.yellow,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: dsColors.ice,
    paddingHorizontal: 16,
  },
};

const buttonTextVariants: Record<ButtonVariant, { default: string }> = {
  primary: { default: dsColors.deep },
  secondary: { default: dsColors.yellow },
  ghost: { default: dsColors.terrain },
};

function buttonForeground(variant: ButtonVariant, theme: 'light' | 'dark'): string {
  return variant === 'secondary' ? Colors[theme].text : buttonTextVariants[variant].default;
}

export function PillButton({
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  style,
  children,
  ...props
}: ButtonProps) {
  const theme = useColorScheme();
  const textColor = buttonForeground(variant, theme);
  const isDisabled = props.disabled || loading;

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        buttonBase,
        buttonVariants[variant],
        buttonSizes[size],
        pressed && !isDisabled && { transform: [{ scale: 0.98 }] },
        isDisabled && { opacity: 0.35 },
        style,
      ]}
      disabled={isDisabled}
      accessibilityRole="button"
    >
      {loading ? <ActivityIndicator color={textColor} /> : icon}
      <DefaultText
        style={{
          fontFamily: fonts.mono,
          fontSize: 12,
          lineHeight: 12,
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: 0.8,
          color: textColor,
        }}
      >
        {children}
      </DefaultText>
    </Pressable>
  );
}

// ─── Icon Button component ────────────────────────────────────────────────
type IconButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  style?: ViewStyle;
  children: ReactNode;
};

const iconButtonBase: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radii.full,
};

const iconButtonSizes: Record<ButtonSize, ViewStyle> = {
  sm: { width: 32, height: 32 },
  md: { width: 38, height: 38 },
};

const iconButtonVariants: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: dsColors.yellow },
  secondary: { borderWidth: 1, borderColor: dsColors.yellow },
  ghost: { borderWidth: 1, borderColor: dsColors.ice },
};

const iconForeground: Record<ButtonVariant, string> = {
  primary: dsColors.deep,
  secondary: dsColors.yellow,
  ghost: dsColors.terrain,
};

export function IconButton({
  variant = 'primary',
  size = 'md',
  loading,
  style,
  children,
  ...props
}: IconButtonProps) {
  const color = iconForeground[variant];
  const isDisabled = props.disabled || loading;
  const icon = isValidElement(children)
    ? cloneElement(children as ReactElement<{ color?: string }>, { color })
    : children;

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        iconButtonBase,
        iconButtonSizes[size],
        iconButtonVariants[variant],
        pressed && !isDisabled && { transform: [{ scale: 0.95 }] },
        isDisabled && { opacity: 0.35 },
        style,
      ]}
      disabled={isDisabled}
      accessibilityRole="button"
    >
      {loading ? <ActivityIndicator color={color} /> : icon}
    </Pressable>
  );
}
