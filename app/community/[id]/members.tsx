import React, { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { PersonCard } from '@/components/cards/PersonCard';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EmptyState } from '@/components/feedback/EmptyState';
import { screenPadding, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { peopleService } from '@/services/peopleService';
import { useAsyncData } from '@/hooks/useAsyncData';

export default function CommunityMembersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // Mock: the people directory doubles as the member list for now.
  const loader = useCallback(() => peopleService.getPeople(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.communities.membersTitle} />
      {loading ? (
        <ListSkeleton rows={8} />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(u) => `${id}-${u.id}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenPadding, paddingBottom: spacing.giant },
});
