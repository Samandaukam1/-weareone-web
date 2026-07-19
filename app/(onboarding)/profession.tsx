import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { SearchBar } from '@/components/forms/SearchBar';
import { SelectRow } from '@/components/forms/SelectRow';
import { EmptyState } from '@/components/feedback/EmptyState';
import { uz } from '@/constants/strings';
import { spacing } from '@/constants/theme';
import { professions } from '@/data/professions';
import { useOnboarding } from '@/store/OnboardingContext';

export default function ProfessionScreen() {
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? professions.filter((p) => p.name.toLowerCase().includes(q)) : professions;
  }, [query]);

  return (
    <StepScreen
      step={5}
      title={uz.onboarding.professionTitle}
      subtitle={uz.onboarding.professionSubtitle}
      onContinue={() => router.push('/(onboarding)/help-skills')}
      continueDisabled={!draft.profession}
    >
      <SearchBar value={query} onChangeText={setQuery} placeholder={uz.onboarding.professionPlaceholder} />
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState icon="briefcase-outline" title={uz.common.emptySearch} body={uz.common.emptySearchBody} compact />
        }
        renderItem={({ item }) => (
          <SelectRow
            label={item.name}
            onPress={() => update({ profession: item.name })}
            selected={draft.profession === item.name}
          />
        )}
      />
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.sm },
  listContent: { paddingBottom: spacing.xl },
});
