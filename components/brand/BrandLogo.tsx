import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { illustrations } from '@/constants/illustrations';
import { useAppTheme } from '@/store/ThemeContext';

interface BrandLogoProps {
  variant?: 'mark' | 'horizontal';
  size?: number;
  /** Kept for API compatibility — the logo no longer animates by design. */
  animated?: boolean;
}

/**
 * Static brand logo. The previous floating/glow animation was removed —
 * the mark stands on its own without decoration.
 */
export function BrandLogo({ variant = 'horizontal', size = 44 }: BrandLogoProps) {
  const { isDark } = useAppTheme();
  const horizontal = variant === 'horizontal';

  return (
    <View style={[styles.wrap, !isDark && horizontal ? styles.lightHorizontal : null]}>
      <Image
        source={horizontal ? illustrations.logoHorizontal : illustrations.logoMark}
        resizeMode="contain"
        accessible
        accessibilityRole="image"
        accessibilityLabel="Weareone"
        style={horizontal ? { width: size * 2.7, height: size } : { width: size, height: size }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  // The horizontal lockup is drawn on a navy plate so it stays legible on light.
  lightHorizontal: { backgroundColor: '#101421', borderRadius: 14, paddingHorizontal: 8 },
});
