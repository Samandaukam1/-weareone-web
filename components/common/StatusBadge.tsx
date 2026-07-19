import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { spacing, radius } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'premium';

interface StatusBadgeProps {
  label: string;
  tone?: Tone;
}

/** Small pill label: listing status, urgency, activity level, etc. */
export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  const { colors } = useAppTheme();
  const tones: Record<Tone, { bg: string; fg: string }> = {
    success: { bg: colors.successSoft, fg: colors.success },
    warning: { bg: colors.warningSoft, fg: colors.warning },
    error: { bg: colors.errorSoft, fg: colors.error },
    info: { bg: colors.infoSoft, fg: colors.info },
    neutral: { bg: colors.surface, fg: colors.textSecondary },
    premium: { bg: colors.premiumSoft, fg: colors.premium },
  };
  const t = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <AppText variant="label" style={{ color: t.fg }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
});
