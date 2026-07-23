import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { Button } from '@/components/buttons/Button';
import { GlassCard } from '@/components/brand/GlassCard';
import { GradientBackground } from '@/components/brand/GradientBackground';
import { ScreenEntrance } from '@/components/brand/ScreenEntrance';
import { spacing, radius, screenPadding, shadows, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { useSession } from '@/store/SessionContext';
import { useOnboarding } from '@/store/OnboardingContext';
import { useProfile } from '@/store/ProfileContext';
import { useContent } from '@/store/ContentContext';

export default function CompletionScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useSession();
  const { draft, reset } = useOnboarding();
  const { profile, updateProfile } = useProfile();
  const { joinedCommunityIds, joinedGroupIds, toggleJoinedCommunity, toggleJoinedGroup } = useContent();
  const [finishing, setFinishing] = useState(false);

  const finish = () => {
    setFinishing(true);
    // Apply onboarding answers to the persistent profile.
    updateProfile({
      originCountry: draft.originCountry ?? profile.originCountry,
      currentCountry: draft.currentCountry ?? profile.currentCountry,
      currentCity: draft.currentCity ?? profile.currentCity,
      languages: draft.languages.length > 0 ? draft.languages : profile.languages,
      profession: draft.profession ?? profile.profession,
      helpSkills: draft.helpSkills.length > 0 ? draft.helpSkills : profile.helpSkills,
      interests: draft.interests.length > 0 ? draft.interests : profile.interests,
      avatarColor: draft.avatarColor ?? profile.avatarColor,
      ...(draft.avatarUrl ? { avatarUrl: draft.avatarUrl } : {}),
    });
    for (const id of draft.joinedCommunityIds) {
      if (!joinedCommunityIds.includes(id)) toggleJoinedCommunity(id);
    }
    for (const id of draft.joinedGroupIds) {
      if (!joinedGroupIds.includes(id)) toggleJoinedGroup(id);
    }
    reset();
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <GradientBackground decorative>
      <ScreenEntrance
        style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, spacing.md) }]}
      >
        <View style={styles.body}>
          <GlassCard compact style={styles.successBadge}>
            <View style={styles.iconCircle}>
              <Ionicons name="checkmark" size={22} color={colors.textPrimary} />
            </View>
            <AppText variant="label" color="textSecondary">
              Profil va tavsiyalar tayyor
            </AppText>
          </GlassCard>
          <AppText variant="largeTitle" align="center">
            {uz.onboarding.completionTitle}
          </AppText>
          <AppText variant="body" color="textSecondary" align="center" style={styles.subtitle}>
            {uz.onboarding.completionSubtitle}
          </AppText>
        </View>
        <Button
          label={uz.onboarding.completionAction}
          onPress={finish}
          loading={finishing}
          style={styles.action}
        />
      </ScreenEntrance>
    </GradientBackground>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: screenPadding,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  successBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.brandGlow,
  },
  subtitle: { maxWidth: 320 },
  action: { alignSelf: 'center', marginBottom: spacing.sm },
});
