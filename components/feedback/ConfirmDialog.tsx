import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { useAppTheme } from '@/store/ThemeContext';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useAppTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={uz.common.cancel}
        />
        <View style={[styles.card, shadows.modal, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}> 
          <AppText variant="cardTitle" align="center">
            {title}
          </AppText>
          {body ? (
            <AppText variant="body" color="textSecondary" align="center" style={styles.body}>
              {body}
            </AppText>
          ) : null}
          <View style={styles.actions}>
            <Button label={uz.common.cancel} onPress={onCancel} variant="ghost" style={styles.action} fullWidth={false} />
            <Button
              label={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'danger' : 'primary'}
              style={styles.action}
              fullWidth={false}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  overlay: { ...StyleSheet.absoluteFillObject },
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 360,
    gap: spacing.xs,
  },
  body: { marginTop: spacing.xxs },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  action: { flex: 1 },
});
