import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { AnnouncementCard } from '@/components/cards/AnnouncementCard';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EmptyState } from '@/components/feedback/EmptyState';
import { screenPadding, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';

export default function CommunityAnnouncementsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const loader = useCallback(() => communityService.getAnnouncements(id ?? undefined), [id]);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.communities.announcements} />
      {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={4} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(a) => a.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              icon="megaphone-outline"
              title={uz.notifications.emptyTitle}
              body={uz.notifications.emptyBody}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <AnnouncementCard announcement={item} />
            </View>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  padded: { paddingHorizontal: screenPadding },
  list: { paddingHorizontal: screenPadding, paddingVertical: spacing.md, paddingBottom: spacing.giant },
  cardWrap: { marginBottom: spacing.sm },
});
