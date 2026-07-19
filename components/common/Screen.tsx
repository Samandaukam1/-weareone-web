import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenPadding, spacing } from '@/constants/theme';
import { ScreenEntrance } from '@/components/brand/ScreenEntrance';
import { GradientBackground } from '@/components/brand/GradientBackground';
import { useAppTheme } from '@/store/ThemeContext';

interface ScreenProps {
  children: React.ReactNode;
  /** Wrap content in a ScrollView (default true for long screens). */
  scroll?: boolean;
  /** Apply default horizontal padding. */
  padded?: boolean;
  /** Add top safe-area inset (off when a header already covers it). */
  safeTop?: boolean;
  /** Add bottom safe-area inset padding. */
  safeBottom?: boolean;
  /** Enable KeyboardAvoidingView for form screens. */
  keyboard?: boolean;
  backgroundColor?: string;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  /** Low-opacity ambient brand glows for hero/onboarding screens. */
  decorative?: boolean;
}

/**
 * Base screen container: background, safe areas, optional scroll and
 * keyboard handling. Every route renders inside a Screen.
 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  safeTop = false,
  safeBottom = false,
  keyboard = false,
  backgroundColor,
  style,
  contentStyle,
  decorative = false,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  const paddingStyle: ViewStyle = {
    paddingTop: safeTop ? insets.top : 0,
    paddingBottom: safeBottom ? Math.max(insets.bottom, spacing.md) : 0,
  };

  const inner = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        padded ? styles.padded : null,
        { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xl },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padded ? styles.padded : null, contentStyle]}>{children}</View>
  );

  const body = keyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <GradientBackground decorative={decorative} baseColor={backgroundColor ?? colors.background}>
      <View style={[styles.flex, paddingStyle, style]}>
        <ScreenEntrance>{body}</ScreenEntrance>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: screenPadding, width: '100%', maxWidth: 760, alignSelf: 'center' },
});
