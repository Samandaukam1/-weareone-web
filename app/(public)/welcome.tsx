import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassCard } from '@/components/brand/GlassCard';
import { AnimatedIllustration } from '@/components/brand/AnimatedIllustration';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { illustrations } from '@/constants/illustrations';
import { uz } from '@/constants/strings';

const FEATURES: { label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: uz.welcome.communityFeature, icon: 'people-outline' },
  { label: uz.welcome.eventsFeature, icon: 'calendar-outline' },
  { label: uz.welcome.supportFeature, icon: 'heart-outline' },
];

export default function WelcomeScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const heroHeight = Math.min(200, Math.max(150, width * 0.42));

  return (
    <Screen scroll safeTop safeBottom decorative contentStyle={styles.content}>
      <BrandLogo size={38} />

      <View style={styles.hero}>
        <AnimatedIllustration
          source={illustrations.weAreOne}
          accessibilityLabel={uz.welcome.communityFeature}
          height={heroHeight}
        />
        <AppText variant="display" style={styles.headline}>{uz.welcome.headline}</AppText>
        <AppText variant="body" color="textSecondary" style={styles.description}>
          {uz.welcome.description}
        </AppText>
      </View>

      <View style={styles.features}>
        {FEATURES.map((feature) => (
          <GlassCard key={feature.label} compact style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name={feature.icon} size={18} color={colors.primary} />
            </View>
            <AppText variant="smallCaption" align="center" numberOfLines={2}>{feature.label}</AppText>
          </GlassCard>
        ))}
      </View>

      <View style={styles.trustRow}>
        <Ionicons name="shield-checkmark" size={18} color={colors.brandBrightBlue} />
        <AppText variant="caption" color="textSecondary" style={styles.trustText}>{uz.welcome.trust}</AppText>
      </View>

      <View style={styles.actions}>
        <Button label={uz.welcome.start} onPress={() => router.push('/(public)/sign-up')} icon="arrow-forward" />
        <Button label={uz.welcome.haveAccount} onPress={() => router.push('/(public)/sign-in')} variant="outline" />
      </View>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  content: { paddingTop: spacing.md },
  hero: { paddingTop: spacing.md },
  headline: { maxWidth: 620, marginTop: -spacing.xs },
  description: { maxWidth: 520, marginTop: spacing.sm },
  features: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xl },
  featureCard: { flex: 1, padding: spacing.sm, minWidth: 0, alignItems: 'center', gap: spacing.xs },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trustText: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xl },
});
