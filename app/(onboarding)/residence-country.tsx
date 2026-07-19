import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { CountrySelectList } from '@/components/forms/CountrySelectList';
import { AppText } from '@/components/common/AppText';
import { GlassCard } from '@/components/brand/GlassCard';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { countryFlag, countryName } from '@/data/countries';
import { useOnboarding } from '@/store/OnboardingContext';

export default function ResidenceCountryScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const origin = draft.originCountry;
  const destination = draft.currentCountry;

  return (
    <StepScreen
      step={2}
      title={uz.onboarding.residenceTitle}
      subtitle={uz.onboarding.residenceSubtitle}
      onContinue={() => router.push('/(onboarding)/residence-city')}
      continueDisabled={!destination}
    >
      <GlassCard compact style={styles.bridge}>
        <View style={styles.country}>
          <AppText style={styles.flag}>{origin ? countryFlag(origin) : '🌍'}</AppText>
          <AppText variant="smallCaption" color="textSecondary" numberOfLines={1}>
            {origin ? countryName(origin) : uz.common.select}
          </AppText>
        </View>
        <Ionicons name="arrow-forward" size={20} color={colors.brandBrightBlue} />
        <View style={styles.country}>
          <AppText style={styles.flag}>{destination ? countryFlag(destination) : '🌍'}</AppText>
          <AppText variant="smallCaption" color="textSecondary" numberOfLines={1}>
            {destination ? countryName(destination) : uz.common.select}
          </AppText>
        </View>
      </GlassCard>
      <CountrySelectList
        selectedCode={destination}
        onSelect={(country) => update({ currentCountry: country.code, currentCity: undefined })}
      />
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  bridge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
  country: { width: 76, alignItems: 'center', gap: spacing.xxs },
  flag: { fontSize: 24 },
});
