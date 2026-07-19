import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { paymentService } from '@/services/paymentService';
import { PaymentState } from '@/types';

export default function ListingPaymentScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const summary = paymentService.getSummary('listing');
  const [state, setState] = useState<PaymentState>('idle');

  const pay = async () => {
    setState('processing');
    const result = await paymentService.pay('listing');
    setState(result);
    if (result === 'success') router.replace('/listing/success');
  };

  const feedback = state === 'failed'
    ? { icon: 'close-circle' as const, title: uz.payment.failedTitle, body: uz.payment.failedBody, color: colors.error }
    : state === 'pending'
      ? { icon: 'time' as const, title: uz.payment.pendingTitle, body: uz.payment.pendingBody, color: colors.warning }
      : null;

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.payment.title} />
      <Screen scroll safeBottom>
        <View style={styles.hero}>
          <View style={styles.iconCircle}>
            <Ionicons name="card-outline" size={32} color={colors.primary} />
          </View>
          <AppText variant="title" align="center">{uz.payment.listingTitle}</AppText>
          <AppText color="textSecondary" align="center">{uz.payment.listingBody}</AppText>
        </View>

        <View style={styles.summary}>
          <AppText variant="sectionTitle">{uz.payment.summary}</AppText>
          <View style={styles.totalRow}>
            <AppText color="textSecondary">{uz.payment.total}</AppText>
            <AppText variant="title">${summary.amountUsd.toFixed(2)}</AppText>
          </View>
        </View>

        <View style={styles.demoNote}>
          <Ionicons name="information-circle-outline" size={20} color={colors.info} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>
            {uz.payment.demoNote}
          </AppText>
        </View>

        {feedback ? (
          <View style={styles.feedback}>
            <Ionicons name={feedback.icon} size={28} color={feedback.color} />
            <View style={styles.flex}>
              <AppText variant="bodyMedium">{feedback.title}</AppText>
              <AppText variant="caption" color="textSecondary">{feedback.body}</AppText>
            </View>
          </View>
        ) : null}

        <Button
          label={state === 'processing' ? uz.payment.processing : uz.payment.pay}
          onPress={pay}
          loading={state === 'processing'}
          icon="lock-closed-outline"
          style={styles.pay}
        />
        <Button
          label={uz.payment.restore}
          onPress={() => void paymentService.restorePurchases()}
          variant="ghost"
        />
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  iconCircle: {
    width: spacing.giant,
    height: spacing.giant,
    borderRadius: radius.circle,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  demoNote: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  feedback: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
  flex: { flex: 1 },
  pay: { marginTop: spacing.xl },
});
