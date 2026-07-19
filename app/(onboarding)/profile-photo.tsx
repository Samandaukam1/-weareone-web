import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { spacing, radius, minTouchTarget, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { useOnboarding } from '@/store/OnboardingContext';
import { useProfile } from '@/store/ProfileContext';

const AVATAR_COLORS = [
  '#1B8A5A', '#2E7CF6', '#C2559B', '#D97E3A', '#7A5FD0',
  '#3AA6A6', '#C24747', '#B98A1F', '#5F8D4E', '#4C6EF5',
];

export default function ProfilePhotoScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const { profile } = useProfile();

  const selectedColor = draft.avatarColor ?? AVATAR_COLORS[0];
  const goNext = () => router.push('/(onboarding)/community-recommendation');

  return (
    <StepScreen
      step={8}
      title={uz.onboarding.photoTitle}
      subtitle={uz.onboarding.photoSubtitle}
      onContinue={goNext}
      onSkip={goNext}
      scroll
    >
      <View style={styles.preview}>
        <Avatar name={profile.fullName} color={selectedColor} size="xl" />
      </View>

      <View style={styles.grid}>
        {AVATAR_COLORS.map((color) => (
          <Pressable
            key={color}
            onPress={() => update({ avatarColor: color })}
            accessibilityRole="button"
            accessibilityLabel={`Rang ${color}`}
            accessibilityState={{ selected: selectedColor === color }}
            style={({ pressed }) => [
              styles.swatchWrap,
              selectedColor === color ? styles.swatchSelected : null,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: color }]}>
              {selectedColor === color ? <Ionicons name="checkmark" size={20} color="#FFFFFF" /> : null}
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uz.onboarding.photoPick}
        style={({ pressed }) => [styles.photoPlaceholder, pressed ? { opacity: 0.7 } : null]}
      >
        <Ionicons name="camera-outline" size={20} color={colors.textSecondary} />
        <AppText variant="body" color="textSecondary">
          {uz.onboarding.photoPick}
        </AppText>
      </Pressable>
    </StepScreen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  preview: { alignItems: 'center', marginBottom: spacing.xl },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  swatchWrap: {
    padding: 3,
    borderRadius: radius.circle,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchSelected: { borderColor: colors.primary },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    minHeight: minTouchTarget + 8,
  },
});
