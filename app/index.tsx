import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { AppText } from '@/components/common/AppText';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { GradientBackground } from '@/components/brand/GradientBackground';
import { ScreenEntrance } from '@/components/brand/ScreenEntrance';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { useSession } from '@/store/SessionContext';

export default function Index() {
  const { hydrated, isAuthenticated, hasOnboarded } = useSession();

  if (!hydrated) return <SplashView />;
  if (!isAuthenticated) return <Redirect href="/welcome" />;
  if (!hasOnboarded) return <Redirect href="/origin-country" />;
  return <Redirect href="/(tabs)" />;
}

function SplashView() {
  const { colors } = useAppTheme();
  return (
    <GradientBackground decorative>
      <ScreenEntrance style={styles.entrance}>
        <View style={styles.brand}>
          <BrandLogo variant="mark" size={112} />
          <AppText variant="largeTitle" style={styles.wordmark}>{uz.common.appName}</AppText>
          <AppText variant="caption" color="textSecondary" align="center">{uz.common.tagline}</AppText>
        </View>
        <ActivityIndicator color={colors.brandBrightBlue} style={styles.loader} />
      </ScreenEntrance>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  entrance: { alignItems: 'center', justifyContent: 'center' },
  brand: { alignItems: 'center', gap: spacing.xs },
  wordmark: { marginTop: spacing.md, letterSpacing: -0.7 },
  loader: { position: 'absolute', bottom: spacing.giant },
});
