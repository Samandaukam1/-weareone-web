import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  compact?: boolean;
}

export function GlassCard({ children, style, compact = false }: GlassCardProps) {
  const { colors: themeColors } = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        shadows.card,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        compact ? styles.compact : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  compact: { padding: spacing.sm, borderRadius: radius.md },
});
