import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { SearchBar } from './SearchBar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Country } from '@/types';
import { countries, commonCountries } from '@/data/countries';
import { CountryCard } from '@/components/cards/CountryCard';

interface CountrySelectListProps {
  selectedCode?: string;
  onSelect: (country: Country) => void;
  /** Country code to exclude (e.g. hide origin in the residence step). */
  excludeCode?: string;
}

type Row = { type: 'header'; title: string } | { type: 'country'; country: Country };

/** Searchable country list: common section + full catalogue + empty state. */
export function CountrySelectList({ selectedCode, onSelect, excludeCode }: CountrySelectListProps) {
  const [query, setQuery] = useState('');

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const available = countries.filter((c) => c.code !== excludeCode);
    if (q) {
      return available
        .filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
        .map((country) => ({ type: 'country', country }) as Row);
    }
    return [
      { type: 'header', title: uz.countries.common },
      ...commonCountries
        .filter((c) => c.code !== excludeCode)
        .map((country) => ({ type: 'country', country }) as Row),
      { type: 'header', title: uz.countries.all },
      ...available.map((country) => ({ type: 'country', country }) as Row),
    ];
  }, [query, excludeCode]);

  return (
    <View style={styles.wrap}>
      <SearchBar value={query} onChangeText={setQuery} placeholder={uz.common.search} />
      <FlatList
        data={rows}
        keyExtractor={(row, index) => (row.type === 'header' ? `h-${row.title}` : `${index}-${row.country.code}`)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState icon="search-outline" title={uz.common.emptySearch} body={uz.common.emptySearchBody} compact />
        }
        renderItem={({ item }) =>
          item.type === 'header' ? (
            <AppText variant="label" color="textMuted" style={styles.header}>
              {item.title}
            </AppText>
          ) : (
            <CountryCard
              country={item.country}
              selected={selectedCode === item.country.code}
              onPress={() => onSelect(item.country)}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.sm },
  listContent: { paddingBottom: spacing.giant },
  header: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: spacing.md,
    marginBottom: spacing.xxs,
  },
});
