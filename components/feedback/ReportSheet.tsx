import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SheetModal } from './SheetModal';
import { colors, spacing, radius, minTouchTarget } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { ReportReason, ReportTargetType } from '@/types';
import { reportService } from '@/services/reportService';

interface ReportSheetProps {
  visible: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
}

const REASONS = Object.keys(uz.report.reasons) as ReportReason[];

type Step = 'reason' | 'details' | 'success';

/**
 * Full report flow in a bottom sheet: pick reason → optional details →
 * submit → success. Reused for listings, profiles, groups, messages, etc.
 */
export function ReportSheet({ visible, onClose, targetType, targetId }: ReportSheetProps) {
  const [step, setStep] = useState<Step>('reason');
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setStep('reason');
      setReason(null);
      setDescription('');
      setSubmitting(false);
    }
  }, [visible]);

  const submit = async () => {
    if (!reason) return;
    setSubmitting(true);
    await reportService.submitReport(targetType, targetId, reason, description.trim() || undefined);
    setSubmitting(false);
    setStep('success');
  };

  return (
    <SheetModal
      visible={visible}
      onClose={onClose}
      title={step === 'success' ? undefined : uz.report.title}
    >
      {step === 'reason' ? (
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <AppText variant="body" color="textSecondary" style={styles.subtitle}>
            {uz.report.subtitle}
          </AppText>
          {REASONS.map((r) => (
            <Pressable
              key={r}
              onPress={() => {
                setReason(r);
                setStep('details');
              }}
              accessibilityRole="button"
              accessibilityLabel={uz.report.reasons[r]}
              style={({ pressed }) => [styles.reasonRow, pressed ? { backgroundColor: colors.pressedOverlay } : null]}
            >
              <AppText variant="bodyMedium">{uz.report.reasons[r]}</AppText>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {step === 'details' && reason ? (
        <View>
          <View style={styles.selectedReason}>
            <Ionicons name="flag-outline" size={18} color={colors.error} />
            <AppText variant="bodyMedium">{uz.report.reasons[reason]}</AppText>
          </View>
          <TextField
            label={uz.report.descriptionLabel}
            placeholder={uz.report.descriptionPlaceholder}
            value={description}
            onChangeText={setDescription}
            multiline
            multilineHeight={100}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={uz.report.attachEvidence}
            style={({ pressed }) => [styles.evidence, pressed ? { opacity: 0.7 } : null]}
          >
            <Ionicons name="attach-outline" size={20} color={colors.textSecondary} />
            <AppText variant="body" color="textSecondary">
              {uz.report.attachEvidence}
            </AppText>
          </Pressable>
          <Button label={uz.report.submit} onPress={submit} loading={submitting} style={styles.submit} />
        </View>
      ) : null}

      {step === 'success' ? (
        <View style={styles.success}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={32} color={colors.primary} />
          </View>
          <AppText variant="sectionTitle" align="center">
            {uz.report.successTitle}
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            {uz.report.successBody}
          </AppText>
          <Button label={uz.common.close} onPress={onClose} variant="secondary" style={styles.submit} />
        </View>
      ) : null}
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  scroll: { maxHeight: 420 },
  subtitle: { marginBottom: spacing.xs },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: minTouchTarget + 4,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  selectedReason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.errorSoft,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  evidence: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: minTouchTarget,
  },
  submit: { marginTop: spacing.md },
  success: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.circle,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
