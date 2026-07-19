import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { spacing, radius } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

export function LoadingState({ padded = true }: { padded?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.center, padded ? styles.padded : null]} accessibilityLabel="Yuklanmoqda">
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

interface SkeletonProps {
  width?: ViewStyle['width'];
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/** Pulsing placeholder block for skeleton loading layouts. */
export function Skeleton({ width = '100%', height = 16, borderRadius = radius.sm, style }: SkeletonProps) {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.6, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: colors.skeleton, opacity }, style]}
    />
  );
}

/** Ready-made skeleton for card lists (used by tab screens while loading). */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={styles.row}>
          <Skeleton width={48} height={48} borderRadius={radius.circle} />
          <View style={styles.rowText}>
            <Skeleton width="70%" height={14} />
            <Skeleton width="45%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  padded: { paddingVertical: spacing.giant },
  list: { gap: spacing.lg, paddingVertical: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { flex: 1, gap: spacing.xs },
});
