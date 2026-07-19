import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { minTouchTarget, radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { reportService } from '@/services/reportService';
import { ReportReason, ReportTargetType } from '@/types';

const REASONS = Object.keys(uz.report.reasons) as ReportReason[];
const TARGET_TYPES: ReportTargetType[] = ['listing', 'profile', 'community', 'group', 'post', 'message', 'comment'];

export default function ReportScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const params = useLocalSearchParams<{ targetType?: string; targetId?: string }>();
  const targetType = TARGET_TYPES.includes(params.targetType as ReportTargetType)
    ? params.targetType as ReportTargetType
    : 'listing';
  const targetId = params.targetId ?? '';
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async () => {
    if (!reason) return;
    setSubmitting(true);
    await reportService.submitReport(targetType, targetId, reason, description.trim() || undefined);
    setSubmitting(false);
    setSuccess(true);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={success ? uz.report.successTitle : uz.report.title} />
      <Screen scroll keyboard safeBottom>
        {success ? (
          <View style={styles.success}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={32} color={colors.primary} />
            </View>
            <AppText variant="title" align="center">{uz.report.successTitle}</AppText>
            <AppText color="textSecondary" align="center">{uz.report.successBody}</AppText>
            <Button label={uz.common.done} onPress={() => router.back()} style={styles.submit} />
          </View>
        ) : (
          <>
            <AppText color="textSecondary" style={styles.subtitle}>{uz.report.subtitle}</AppText>
            <View style={styles.reasons}>
              {REASONS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setReason(item)}
                  accessibilityRole="button"
                  accessibilityLabel={uz.report.reasons[item]}
                  accessibilityState={{ selected: reason === item }}
                  style={({ pressed }) => [styles.reason, reason === item ? styles.reasonSelected : null, pressed ? styles.pressed : null]}
                >
                  <AppText variant="bodyMedium" style={styles.flex}>{uz.report.reasons[item]}</AppText>
                  <Ionicons name={reason === item ? 'radio-button-on' : 'radio-button-off'} size={20} color={reason === item ? colors.primary : colors.textMuted} />
                </Pressable>
              ))}
            </View>
            {reason ? (
              <>
                <TextField
                  label={uz.report.descriptionLabel}
                  placeholder={uz.report.descriptionPlaceholder}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                />
                <Pressable accessibilityRole="button" accessibilityLabel={uz.report.attachEvidence} style={styles.evidence}>
                  <Ionicons name="attach-outline" size={20} color={colors.textSecondary} />
                  <AppText color="textSecondary">{uz.report.attachEvidence}</AppText>
                </Pressable>
                <Button label={uz.report.submit} onPress={submit} loading={submitting} style={styles.submit} />
              </>
            ) : null}
          </>
        )}
      </Screen>
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  subtitle: { marginTop: spacing.md, marginBottom: spacing.sm },
  reasons: { marginBottom: spacing.lg },
  reason: {
    minHeight: minTouchTarget + spacing.xxs,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  reasonSelected: { backgroundColor: colors.primaryLight },
  pressed: { opacity: 0.75 },
  flex: { flex: 1 },
  evidence: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  submit: { marginTop: spacing.lg },
  success: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.giant },
  successIcon: {
    width: spacing.giant,
    height: spacing.giant,
    borderRadius: radius.circle,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
