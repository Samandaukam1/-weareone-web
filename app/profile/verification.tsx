import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { useToast } from '@/components/feedback/Toast';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { useProfile } from '@/store/ProfileContext';
import { VerificationStatus, VerificationType } from '@/types';

const TYPES: VerificationType[] = ['email', 'phone', 'identity', 'professional', 'business'];
const LABELS: Record<string, string> = {
  email: uz.verification.email,
  phone: uz.verification.phone,
  identity: uz.verification.identity,
  professional: uz.verification.professional,
  business: uz.verification.business,
};
const STATUS_LABEL: Record<VerificationStatus, string> = {
  none: uz.verification.notVerified,
  pending: uz.verification.pending,
  verified: uz.verification.verified,
  rejected: uz.verification.notVerified,
};

export default function VerificationScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { profile, updateProfile } = useProfile();
  const { showToast } = useToast();

  const requestVerification = (type: VerificationType) => {
    const existing = profile.verifications.find((verification) => verification.type === type);
    const next = existing
      ? profile.verifications.map((verification) => verification.type === type ? { ...verification, status: 'pending' as const } : verification)
      : [...profile.verifications, { type, status: 'pending' as const }];
    updateProfile({ verifications: next });
    showToast(uz.verification.requestedToast);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.verification.title} />
      <Screen scroll safeBottom>
        <View style={styles.why}>
          <Ionicons name="shield-checkmark-outline" size={28} color={colors.primary} />
          <View style={styles.flex}>
            <AppText variant="sectionTitle">{uz.verification.why}</AppText>
            <AppText color="textSecondary">{uz.verification.whyBody}</AppText>
          </View>
        </View>

        <View style={styles.rows}>
          {TYPES.map((type) => {
            const status = profile.verifications.find((verification) => verification.type === type)?.status ?? 'none';
            return (
              <View key={type} style={styles.row}>
                <View style={styles.flex}>
                  <AppText variant="bodyMedium">{LABELS[type]}</AppText>
                  <StatusBadge
                    label={STATUS_LABEL[status]}
                    tone={status === 'verified' ? 'success' : status === 'pending' ? 'warning' : 'neutral'}
                  />
                </View>
                {status === 'none' || status === 'rejected' ? (
                  <Button label={uz.verification.verify} onPress={() => requestVerification(type)} small fullWidth={false} />
                ) : null}
              </View>
            );
          })}
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel={uz.verification.uploadDoc} style={styles.upload}>
          <Ionicons name="cloud-upload-outline" size={26} color={colors.primary} />
          <AppText variant="bodyMedium">{uz.verification.uploadDoc}</AppText>
        </Pressable>
        <View style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />
          <AppText variant="caption" color="textSecondary" style={styles.flex}>{uz.verification.privacyNote}</AppText>
        </View>
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  why: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, marginTop: spacing.md, backgroundColor: colors.primaryLight, borderRadius: radius.lg },
  flex: { flex: 1 },
  rows: { marginTop: spacing.lg },
  row: { minHeight: spacing.giant + spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.divider },
  upload: { minHeight: spacing.giant + spacing.md, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, marginTop: spacing.xl, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.primary, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  privacy: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
});
