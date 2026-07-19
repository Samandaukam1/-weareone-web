import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { minTouchTarget, motion, radius } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/store/ThemeContext';

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  color?: string;
  badgeCount?: number;
  disabled?: boolean;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 21,
  color,
  badgeCount,
  disabled,
}: IconButtonProps) {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (toValue: number) => {
    if (reducedMotion) return;
    Animated.timing(scale, { toValue, duration: motion.fast, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        disabled={disabled}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.glass, borderColor: pressed ? colors.borderStrong : colors.border },
          pressed ? { backgroundColor: colors.pressedOverlay } : null,
          disabled ? styles.disabled : null,
        ]}
      >
        <Ionicons name={icon} size={size} color={color ?? colors.textPrimary} />
        {badgeCount && badgeCount > 0 ? (
          <View style={[styles.badge, { backgroundColor: colors.brandPink }]}> 
            <AppText variant="smallCaption" style={{ color: colors.textOnPrimary }}>
              {badgeCount > 99 ? '99+' : badgeCount}
            </AppText>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    minWidth: minTouchTarget - 2,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  disabled: { opacity: 0.4 },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
});
