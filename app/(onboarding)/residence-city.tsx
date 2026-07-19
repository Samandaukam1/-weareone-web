import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { AppText } from '@/components/common/AppText';
import { SearchBar } from '@/components/forms/SearchBar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { spacing, radius, minTouchTarget, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { citiesOf } from '@/data/cities';
import { useOnboarding } from '@/store/OnboardingContext';

export default function ResidenceCityScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const [query, setQuery] = useState('');

  const cityOptions = useMemo(() => {
    const list = draft.currentCountry ? citiesOf(draft.currentCountry) : [];
    const q = query.trim().toLowerCase();
    return q ? list.filter((c) => c.name.toLowerCase().includes(q)) : list;
  }, [draft.currentCountry, query]);

  const customCity = query.trim();
  const showCustomOption =
    customCity.length > 1 &&
    !cityOptions.some((c) => c.name.toLowerCase() === customCity.toLowerCase());

  return (
    <StepScreen
      step={3}
      title={uz.onboarding.cityTitle}
      subtitle={uz.onboarding.citySubtitle}
      onContinue={() => router.push('/(onboarding)/languages')}
      continueDisabled={!draft.currentCity}
    >
      <SearchBar value={query} onChangeText={setQuery} placeholder={uz.onboarding.cityPlaceholder} />
      <FlatList
        data={cityOptions}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          showCustomOption ? (
            <Pressable
              onPress={() => update({ currentCity: customCity })}
              accessibilityRole="button"
              accessibilityLabel={customCity}
              style={({ pressed }) => [
                styles.row,
                draft.currentCity === customCity ? styles.rowSelected : null,
                pressed ? { opacity: 0.7 } : null,
              ]}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <AppText variant="bodyMedium" style={styles.name}>
                “{customCity}”
              </AppText>
              {draft.currentCity === customCity ? (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              ) : null}
            </Pressable>
          ) : null
        }
        ListEmptyComponent={
          !showCustomOption ? (
            <EmptyState
              icon="location-outline"
              title={uz.common.emptySearch}
              body={uz.onboarding.cityPlaceholder}
              compact
            />
          ) : null
        }
        renderItem={({ item }) => {
          const selected = draft.currentCity === item.name;
          return (
            <Pressable
              onPress={() => update({ currentCity: item.name })}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.row,
                selected ? styles.rowSelected : null,
                pressed ? { opacity: 0.7 } : null,
              ]}
            >
              <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
              <AppText variant="bodyMedium" style={styles.name} numberOfLines={1}>
                {item.name}
              </AppText>
              {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        }}
      />
    </StepScreen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  list: { marginTop: spacing.sm },
  listContent: { paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchTarget + 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  rowSelected: { backgroundColor: colors.primaryLight },
  name: { flex: 1 },
});
