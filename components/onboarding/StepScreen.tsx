import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { ProgressHeader } from '@/components/navigation/ProgressHeader';
import { GradientBackground } from '@/components/brand/GradientBackground';
import { ScreenEntrance } from '@/components/brand/ScreenEntrance';
import { colors, screenPadding, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { useAppTheme } from '@/store/ThemeContext';

export const TOTAL_ONBOARDING_STEPS = 10;

interface StepScreenProps {
  step: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onContinue: () => void;
  continueDisabled?: boolean;
  continueLabel?: string;
  continueLoading?: boolean;
  onSkip?: () => void;
  scroll?: boolean;
  footerHint?: string;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

/** Shared premium frame for every onboarding step. */
export function StepScreen({
  step,
  title,
  subtitle,
  children,
  onContinue,
  continueDisabled = false,
  continueLabel,
  continueLoading = false,
  onSkip,
  scroll = false,
  footerHint,
  secondaryActionLabel,
  onSecondaryAction,
}: StepScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors: themeColors } = useAppTheme();

  const heading = (
    <View style={styles.heading}>
      <AppText variant="largeTitle">{title}</AppText>
      {subtitle ? (
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );

  return (
    <GradientBackground decorative>
      <ScreenEntrance>
        <ProgressHeader step={step} totalSteps={TOTAL_ONBOARDING_STEPS} onSkip={onSkip} />
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {heading}
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.staticContent]}>
            {heading}
            {children}
          </View>
        )}
        <View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(insets.bottom, spacing.md),
              borderTopColor: themeColors.border,
              backgroundColor: themeColors.glass,
            },
          ]}
        >
          {footerHint ? (
            <AppText variant="caption" color="textSecondary" align="center" style={styles.hint}>
              {footerHint}
            </AppText>
          ) : null}
          <View style={styles.footerActions}>
            {secondaryActionLabel && onSecondaryAction ? (
              <Button label={secondaryActionLabel} onPress={onSecondaryAction} variant="ghost" />
            ) : null}
            <Button
              label={continueLabel ?? uz.common.continue}
              onPress={onContinue}
              disabled={continueDisabled}
              loading={continueLoading}
            />
          </View>
        </View>
      </ScreenEntrance>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { paddingTop: spacing.sm, paddingBottom: spacing.md },
  subtitle: { marginTop: spacing.xs, maxWidth: 620 },
  scrollContent: {
    paddingHorizontal: screenPadding,
    paddingBottom: spacing.xl,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  staticContent: {
    paddingHorizontal: screenPadding,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  footer: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.glass,
    gap: spacing.xs,
  },
  hint: { paddingHorizontal: spacing.md },
  footerActions: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
