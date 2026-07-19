import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Chip } from '@/components/common/Chip';
import { uz } from '@/constants/strings';
import { spacing } from '@/constants/theme';
import { languageOptions } from '@/data/languages';
import { useOnboarding } from '@/store/OnboardingContext';

export default function LanguagesScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();

  const toggle = (name: string) => {
    update({
      languages: draft.languages.includes(name)
        ? draft.languages.filter((l) => l !== name)
        : [...draft.languages, name],
    });
  };

  return (
    <StepScreen
      step={4}
      title={uz.onboarding.languagesTitle}
      subtitle={uz.onboarding.languagesSubtitle}
      onContinue={() => router.push('/(onboarding)/profession')}
      continueDisabled={draft.languages.length === 0}
      scroll
    >
      <View style={styles.chips}>
        {languageOptions.map((lang) => (
          <Chip
            key={lang.code}
            label={lang.name}
            selected={draft.languages.includes(lang.name)}
            onPress={() => toggle(lang.name)}
          />
        ))}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
