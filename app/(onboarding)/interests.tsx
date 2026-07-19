import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Chip } from '@/components/common/Chip';
import { uz } from '@/constants/strings';
import { spacing } from '@/constants/theme';
import { interestOptions } from '@/data/interests';
import { useOnboarding } from '@/store/OnboardingContext';

export default function InterestsScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();

  const toggle = (name: string) => {
    update({
      interests: draft.interests.includes(name)
        ? draft.interests.filter((i) => i !== name)
        : [...draft.interests, name],
    });
  };

  const goNext = () => router.push('/(onboarding)/profile-photo');

  return (
    <StepScreen
      step={7}
      title={uz.onboarding.interestsTitle}
      subtitle={uz.onboarding.interestsSubtitle}
      onContinue={goNext}
      onSkip={goNext}
      scroll
    >
      <View style={styles.chips}>
        {interestOptions.map((interest) => (
          <Chip
            key={interest}
            label={interest}
            selected={draft.interests.includes(interest)}
            onPress={() => toggle(interest)}
          />
        ))}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
