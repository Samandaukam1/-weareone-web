import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { minTouchTarget, motion, radius, spacing } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/store/ThemeContext';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  small?: boolean;
  style?: ViewStyle;
}

/**
 * Single standardized button system: solid primary, flat variants, no
 * gradients or heavy shadows. Press feedback is a light 0.98 scale.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  small = false,
  style,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;

  const animate = (toValue: number) => {
    if (reducedMotion) return;
    Animated.timing(scale, { toValue, duration: motion.fast, useNativeDriver: true }).start();
  };

  const foreground = isDisabled
    ? colors.disabledText
    : variant === 'primary'
      ? colors.textOnPrimary
      : variant === 'danger'
        ? colors.error
        : variant === 'ghost'
          ? colors.primary
          : colors.textPrimary;

  const backgroundFor = (pressed: boolean): ViewStyle => {
    if (isDisabled) return { backgroundColor: colors.disabledBackground };
    switch (variant) {
      case 'primary':
        return { backgroundColor: pressed ? colors.primaryPressed : colors.primary };
      case 'secondary':
        return { backgroundColor: pressed ? colors.primarySoft : colors.primaryLight };
      case 'outline':
        return {
          backgroundColor: pressed ? colors.pressedOverlay : 'transparent',
          borderWidth: 1,
          borderColor: colors.borderStrong,
        };
      case 'ghost':
        return { backgroundColor: pressed ? colors.pressedOverlay : 'transparent' };
      case 'danger':
        return { backgroundColor: pressed ? colors.errorSoft : colors.errorSoft };
    }
  };

  return (
    <Animated.View
      style={[fullWidth ? styles.fullWidth : styles.compact, style, { transform: [{ scale }] }]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={({ pressed }) => [
          styles.base,
          small ? styles.small : styles.regular,
          backgroundFor(pressed),
        ]}
      >
        {loading ? (
          <ActivityIndicator color={foreground} />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={small ? 16 : 19} color={foreground} /> : null}
            <AppText
              variant={small ? 'bodyMedium' : 'button'}
              style={{ color: foreground }}
              numberOfLines={1}
            >
              {label}
            </AppText>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  regular: { height: 46, paddingHorizontal: spacing.lg, minWidth: 132 },
  small: { minHeight: minTouchTarget - 4, paddingHorizontal: spacing.md, minWidth: 88 },
  compact: { alignSelf: 'flex-start' },
  fullWidth: { alignSelf: 'stretch' },
});
