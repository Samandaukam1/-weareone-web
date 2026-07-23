import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { Checkbox } from '@/components/forms/Checkbox';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { StepProgress } from '@/components/navigation/StepProgress';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassCard } from '@/components/brand/GlassCard';
import { useToast } from '@/components/feedback/Toast';
import { spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { isValidEmailOrPhone, isValidPassword, isNonEmpty } from '@/utils/validation';
import { authService } from '@/services/authService';
import { useSession } from '@/store/SessionContext';
import { useProfile } from '@/store/ProfileContext';

interface Errors {
  name?: string;
  identifier?: string;
  password?: string;
  confirm?: string;
  terms?: string;
}

export default function SignUpScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { signUp } = useSession();
  const { updateProfile } = useProfile();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!isNonEmpty(name)) next.name = uz.auth.errors.nameRequired;
    if (!isNonEmpty(identifier)) next.identifier = uz.auth.errors.emailRequired;
    else if (!isValidEmailOrPhone(identifier)) next.identifier = uz.auth.errors.emailInvalid;
    if (!isNonEmpty(password)) next.password = uz.auth.errors.passwordRequired;
    else if (!isValidPassword(password)) next.password = uz.auth.errors.passwordShort;
    if (confirm !== password) next.confirm = uz.auth.errors.passwordMismatch;
    if (!termsAccepted) next.terms = uz.auth.errors.termsRequired;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await authService.signUp(name.trim(), identifier.trim(), password);
    setLoading(false);
    if (!result.ok) {
      showToast(result.error ?? uz.auth.signUpTitle, 'error');
      return;
    }
    updateProfile({ fullName: name.trim() });
    if (result.needsConfirmation) {
      // "Confirm email" is enabled: no session yet, so send them to sign in.
      showToast('Tasdiqlash uchun emailingizni tekshiring', 'info');
      router.replace('/(public)/sign-in');
      return;
    }
    signUp();
    showToast(uz.auth.signUpTitle);
    router.replace('/(onboarding)/origin-country');
  };

  return (
    <View style={styles.root}>
      <ScreenHeader transparent />
      <Screen scroll keyboard safeBottom decorative>
        <View style={styles.brandRow}>
          <BrandLogo size={30} />
          <View style={styles.progress}><StepProgress progress={0.1} /></View>
        </View>
        <AppText variant="largeTitle" style={styles.title}>
          {uz.auth.signUpTitle}
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          {uz.auth.signUpSubtitle}
        </AppText>

        <GlassCard style={styles.formCard}>
          <TextField
            label={uz.auth.fullName}
            placeholder={uz.auth.fullNamePlaceholder}
            value={name}
            onChangeText={setName}
            error={errors.name}
            autoCapitalize="words"
            textContentType="name"
          />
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
            textContentType="newPassword"
          />
          <TextField
            label={uz.auth.passwordConfirm}
            placeholder={uz.auth.passwordPlaceholder}
            value={confirm}
            onChangeText={setConfirm}
            error={errors.confirm}
            secure
            textContentType="newPassword"
          />

          <Checkbox
            checked={termsAccepted}
            onToggle={() => setTermsAccepted((v) => !v)}
            accessibilityLabel={`${uz.auth.terms} ${uz.auth.termsAgree} ${uz.auth.privacy}`}
          >
            <AppText variant="caption" color="textSecondary">
              {uz.auth.termsPrefix}{' '}
              <AppText variant="caption" style={styles.link} onPress={() => showToast(uz.auth.terms, 'info')}>
                {uz.auth.terms}
              </AppText>{' '}
              {uz.auth.termsAgree}{' '}
              <AppText variant="caption" style={styles.link} onPress={() => showToast(uz.auth.privacy, 'info')}>
                {uz.auth.privacy}
              </AppText>{' '}
              {uz.auth.termsSuffix}
            </AppText>
          </Checkbox>
          {errors.terms ? <AppText variant="caption" style={styles.termsError}>{errors.terms}</AppText> : null}
          <Button label={uz.auth.signUp} onPress={submit} loading={loading} style={styles.submit} icon="arrow-forward" />
        </GlassCard>

        <View style={styles.footer}>
          <AppText variant="body" color="textSecondary">
            {uz.auth.hasAccount}{' '}
          </AppText>
          <AppText variant="bodyMedium" style={styles.link} onPress={() => router.replace('/(public)/sign-in')}>
            {uz.auth.signIn}
          </AppText>
        </View>
      </Screen>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  root: { flex: 1 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progress: { width: 120 },
  title: { marginTop: -spacing.xs },
  subtitle: { marginTop: spacing.xxs, marginBottom: spacing.xl },
  formCard: { marginTop: spacing.xs },
  link: { color: colors.primary },
  termsError: { color: colors.error, marginTop: spacing.xxs },
  submit: { marginTop: spacing.md, alignSelf: 'flex-end' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
});
