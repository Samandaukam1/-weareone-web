import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { SearchBar } from '@/components/forms/SearchBar';
import { IconButton } from '@/components/buttons/IconButton';
import { PersonCard } from '@/components/cards/PersonCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { spacing, screenPadding } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { peopleService } from '@/services/peopleService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useProfile } from '@/store/ProfileContext';
import { topVerification } from '@/components/common/VerifiedBadge';
import { GradientBackground } from '@/components/brand/GradientBackground';

type Filter = 'all' | 'nearby' | 'new' | 'verified' | 'helpers' | 'sameProfession';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: uz.notifications.categories.all },
  { key: 'nearby', label: uz.people.sameCity },
  { key: 'helpers', label: uz.people.canHelp },
  { key: 'verified', label: uz.people.verifiedMembers },
  { key: 'new', label: uz.people.newMembers },
  { key: 'sameProfession', label: uz.people.sameProfession },
];

export default function PeopleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const loader = useCallback(() => peopleService.getPeople(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  const filtered = useMemo(() => {
    if (!data) return [];
    let list = data;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          (u.profession ?? '').toLowerCase().includes(q) ||
          u.currentCity.toLowerCase().includes(q) ||
          u.helpSkills.some((s) => s.name.toLowerCase().includes(q)),
      );
    }
    switch (filter) {
      case 'nearby':
        return list.filter((u) => u.currentCity === profile.currentCity);
      case 'new':
        return [...list].sort((a, b) => b.memberSince.localeCompare(a.memberSince));
      case 'verified':
        return list.filter((u) => topVerification(u.verifications) !== null);
      case 'helpers':
        return list.filter((u) => u.availability === 'available' && u.helpSkills.length > 0);
      case 'sameProfession':
        return list.filter((u) => u.profession === profile.profession);
      default:
        return list;
    }
  }, [data, query, filter, profile.currentCity, profile.profession]);

  return (
    <GradientBackground decorative>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
        <View style={styles.titleRow}>
          <AppText variant="largeTitle" style={styles.title}>
            {uz.people.title}
          </AppText>
          <IconButton
            icon="options-outline"
            onPress={() => router.push('/search/filters')}
            accessibilityLabel={uz.search.filters}
          />
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder={uz.people.searchPlaceholder} />
        </View>

        <View>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(f) => f.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => (
            <Chip label={item.label} selected={filter === item.key} onPress={() => setFilter(item.key)} />
          )}
        />
        </View>

        {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={7} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(u) => u.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState icon="person-outline" title={uz.people.emptyTitle} body={uz.people.emptyBody} />
          }
          renderItem={({ item }) => (
            <PersonCard
              person={item}
              onPress={() => router.push({ pathname: '/person/[id]', params: { id: item.id } })}
            />
          )}
        />
        )}
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  filterRow: {
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  padded: { paddingHorizontal: screenPadding },
  listContent: { paddingHorizontal: screenPadding, paddingBottom: spacing.giant },
});
