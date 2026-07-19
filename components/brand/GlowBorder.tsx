import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { radius } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/store/ThemeContext';

/** Logo color family used by the traveling light. */
const COMET_COLORS = [
  'transparent',
  'transparent',
  '#087DFF',
  '#7225FF',
  '#FF3FA4',
  '#FFB000',
  'transparent',
] as const;
const COMET_LOCATIONS = [0, 0.5, 0.62, 0.72, 0.8, 0.88, 1] as const;

const STATIC_COLORS = ['#087DFF', '#7225FF', '#FF3FA4', '#FF6900', '#FFB000'] as const;

interface GlowBorderProps {
  children: React.ReactNode;
  borderWidth?: number;
  borderRadius?: number;
  /** Full loop duration in ms. */
  duration?: number;
  /** Traveling-light colors; defaults to the full logo family. */
  cometColors?: readonly string[];
  style?: ViewStyle;
}

/**
 * Animated border in the logo colors: a luminous multi-color segment travels
 * around the edge (an oversized rotating gradient clipped to a thin ring).
 * With reduced motion the ring falls back to a static logo gradient.
 */
export function GlowBorder({
  children,
  borderWidth = 2,
  borderRadius = radius.md + 2,
  duration = 2800,
  cometColors,
  style,
}: GlowBorderProps) {
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [duration, reducedMotion, spin]);

  // The rotating square must cover the corners at every angle.
  const side = Math.max(size.w, size.h) * 2.2;
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const gradientColors = (
    reducedMotion
      ? [...(cometColors ?? STATIC_COLORS)]
      : cometColors
        ? ['transparent', 'transparent', ...cometColors, 'transparent']
        : [...COMET_COLORS]
  ) as [string, string, ...string[]];
  const gradientLocations = reducedMotion
    ? undefined
    : ((cometColors
        ? [0, 0.5, ...cometColors.map((_, i) => 0.62 + (0.26 * i) / Math.max(1, cometColors.length - 1)), 1]
        : [...COMET_LOCATIONS]) as [number, number, ...number[]]);

  return (
    <View
      onLayout={(e) =>
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
      style={[
        styles.outer,
        { borderRadius, padding: borderWidth, backgroundColor: colors.border },
        style,
      ]}
    >
      {size.w > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: side,
            height: side,
            left: size.w / 2 - side / 2 + borderWidth,
            top: size.h / 2 - side / 2 + borderWidth,
            transform: [{ rotate }],
          }}
        >
          <LinearGradient
            colors={gradientColors}
            locations={gradientLocations}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.fill}
          />
        </Animated.View>
      ) : null}
      <View style={{ borderRadius: borderRadius - borderWidth, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { overflow: 'hidden' },
  fill: { flex: 1 },
});
