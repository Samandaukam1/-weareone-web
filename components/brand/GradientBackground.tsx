import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/store/ThemeContext';

interface GradientBackgroundProps {
  children: React.ReactNode;
  /** Kept for API compatibility — decorative shapes were removed by design. */
  decorative?: boolean;
  baseColor?: string;
}

/**
 * Clean themed screen background. The previous animated gradient glows were
 * removed on purpose: quality now comes from cards, typography and spacing,
 * not from decorative shapes.
 */
export function GradientBackground({ children, baseColor }: GradientBackgroundProps) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.root, { backgroundColor: baseColor ?? colors.background }]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
