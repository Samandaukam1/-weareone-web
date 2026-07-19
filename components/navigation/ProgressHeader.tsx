import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { IconButton } from '@/components/buttons/IconButton';
import { colors, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { StepProgress } from './StepProgress';
import { useAppTheme } from '@/store/ThemeContext';

interface ProgressHeaderProps {
  step: number;
  totalSteps: number;
  /** Optional skip action for steps that allow it. */
  onSkip?: () => void;
  noBack?: boolean;
}

/** Onboarding header: back, step counter, progress bar, optional skip. */
export function ProgressHeader({ step, totalSteps, onSkip, noBack = false }: ProgressHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors: themeColors } = useAppTheme();
  const progress = Math.min(1, Math.max(0, step / totalSteps));

  return (
    <View style={[styles.wrap, { paddingTop: insets.top, backgroundColor: themeColors.background }]}> 
      <View style={styles.bar}>
        <View style={styles.side}>
          {!noBack && router.canGoBack() ? (
            <IconButton icon="arrow-back" onPress={() => router.back()} accessibilityLabel={uz.common.back} />
          ) : null}
        </View>
        <AppText variant="label" color="textSecondary">
          {uz.onboarding.stepOf(step, totalSteps)}
        </AppText>
        <View style={[styles.side, styles.right]}>
          {onSkip ? (
            <AppText variant="bodyMedium" color="textSecondary" onPress={onSkip} accessibilityRole="button">
              {uz.common.skip}
            </AppText>
          ) : null}
        </View>
      </View>
      <View
        style={styles.progressWrap}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: totalSteps, now: step }}
      >
        <StepProgress progress={progress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.background },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: spacing.xxs,
  },
  side: { minWidth: 72, flexDirection: 'row' },
  right: { justifyContent: 'flex-end', paddingRight: spacing.sm },
  progressWrap: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
});
