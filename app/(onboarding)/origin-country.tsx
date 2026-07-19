import React from 'react';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { CountrySelectList } from '@/components/forms/CountrySelectList';
import { uz } from '@/constants/strings';
import { useOnboarding } from '@/store/OnboardingContext';

export default function OriginCountryScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();

  return (
    <StepScreen
      step={1}
      title={uz.onboarding.originTitle}
      subtitle={uz.onboarding.originSubtitle}
      onContinue={() => router.push('/(onboarding)/residence-country')}
      continueDisabled={!draft.originCountry}
    >
      <CountrySelectList
        selectedCode={draft.originCountry}
        onSelect={(country) => update({ originCountry: country.code })}
      />
    </StepScreen>
  );
}
