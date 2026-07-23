import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassCard } from '@/components/brand/GlassCard';
import { useToast } from '@/components/feedback/Toast';
import { spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { isValidEmailOrPhone, isNonEmpty } from '@/utils/validation';
import { authService } from '@/services/authService';
import { useSession } from '@/store/SessionContext';

export default function SignInScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { signIn } = useSession();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!isNonEmpty(identifier)) next.identifier = uz.auth.errors.emailRequired;
    else if (!isValidEmailOrPhone(identifier)) next.identifier = uz.auth.errors.emailInvalid;
    if (!isNonEmpty(password)) next.password = uz.auth.errors.passwordRequired;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    const result = await authService.signIn(identifier.trim(), password);
    setLoading(false);
    if (result.ok) {
      signIn();
      router.replace('/(tabs)');
    } else {
      showToast(result.error ?? uz.auth.signInTitle, 'error');
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader />
      <Screen scroll keyboard safeBottom decorative>
        <View style={styles.logo}>
          <BrandLogo size={34} />
        </View>
        <AppText variant="largeTitle" style={styles.title}>
          {uz.auth.signInTitle}
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          {uz.auth.signInSubtitle}
        </AppText>

        <GlassCard style={styles.formCard}>
          <TextField
            label={uz.auth.emailOrPhone}
            placeholder={uz.auth.emailPlaceholder}
            value={identifier}
            onChangeText={setIdentifier}
            error={errors.identifier}
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <TextField
            label={uz.auth.password}
            placeholder={uz.auth.passwordPlaceholder}
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secure
            textContentType="password"
          />

          <AppText
            variant="bodyMedium"
            style={styles.forgot}
            onPress={() => router.push('/(public)/forgot-password')}
            accessibilityRole="button"
          >
            {uz.auth.forgotPassword}
          </AppText>

          <Button label={uz.auth.signIn} onPress={submit} loading={loading} style={styles.submit} />
        </GlassCard>

        <View style={styles.footer}>
          <AppText variant="body" color="textSecondary">
            {uz.auth.noAccount}{' '}
          </AppText>
          <AppText variant="bodyMedium" style={styles.link} onPress={() => router.replace('/(public)/sign-up')}>
            {uz.auth.signUp}
          </AppText>
        </View>
      </Screen>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  root: { flex: 1 },
  logo: { marginTop: spacing.sm, marginBottom: spacing.md },
  title: { marginTop: spacing.md },
  subtitle: { marginTop: spacing.xxs, marginBottom: spacing.xl },
  forgot: { color: colors.primary, alignSelf: 'flex-end' },
  submit: { marginTop: spacing.lg },
  formCard: { marginTop: spacing.xs },
  link: { color: colors.primary },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
});
