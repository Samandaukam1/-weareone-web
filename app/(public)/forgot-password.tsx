import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { GlassCard } from '@/components/brand/GlassCard';
import { spacing, radius } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { isValidEmailOrPhone, isNonEmpty } from '@/utils/validation';
import { authService } from '@/services/authService';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (!isNonEmpty(identifier)) {
      setError(uz.auth.errors.emailRequired);
      return;
    }
    if (!isValidEmailOrPhone(identifier)) {
      setError(uz.auth.errors.emailInvalid);
      return;
    }
    setError(undefined);
    setLoading(true);
    await authService.requestPasswordReset(identifier.trim());
    setLoading(false);
    setSent(true);
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={uz.auth.resetTitle} />
      <Screen scroll keyboard safeBottom decorative>
        {sent ? (
          <View style={styles.sent}>
            <View style={[styles.sentIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="mail-open-outline" size={32} color={colors.primary} />
            </View>
            <AppText variant="title" align="center">
              {uz.auth.resetSent}
            </AppText>
            <AppText variant="body" color="textSecondary" align="center">
              {uz.auth.resetSentBody}
            </AppText>
          </View>
        ) : (
          <>
            <AppText variant="body" color="textSecondary" style={styles.subtitle}>
              {uz.auth.resetSubtitle}
            </AppText>
            <GlassCard>
              <TextField
                label={uz.auth.emailOrPhone}
                placeholder={uz.auth.emailPlaceholder}
                value={identifier}
                onChangeText={setIdentifier}
                error={error}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Button label={uz.auth.resetAction} onPress={submit} loading={loading} style={styles.submit} />
            </GlassCard>
          </>
        )}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  subtitle: { marginTop: spacing.md, marginBottom: spacing.lg },
  submit: { marginTop: spacing.sm },
  sent: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.giant },
  sentIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
