import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { SearchBar } from '@/components/forms/SearchBar';
import { CommunityCard } from '@/components/cards/CommunityCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { useToast } from '@/components/feedback/Toast';
import { spacing, screenPadding } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { GradientBackground } from '@/components/brand/GradientBackground';

export default function CommunitiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { joinedCommunityIds, toggleJoinedCommunity } = useContent();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');

  const loader = useCallback(() => communityService.getCommunities(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (c) => c.name.toLowerCase().includes(q) || (c.city ?? '').toLowerCase().includes(q),
    );
  }, [data, query]);

  const joined = filtered.filter((c) => joinedCommunityIds.includes(c.id));
  const discover = filtered.filter((c) => !joinedCommunityIds.includes(c.id));

  const handleToggleJoin = (id: string) => {
    const wasJoined = joinedCommunityIds.includes(id);
    toggleJoinedCommunity(id);
    showToast(wasJoined ? uz.communities.leftToast : uz.communities.joinedToast);
  };

  return (
    <GradientBackground decorative>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
        <AppText variant="largeTitle">{uz.communities.title}</AppText>
        <SearchBar value={query} onChangeText={setQuery} placeholder={uz.communities.searchPlaceholder} />
        </View>

        {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={5} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={[
            ...(joined.length > 0 ? [{ type: 'header' as const, title: uz.communities.yourCommunities }] : []),
            ...joined.map((c) => ({ type: 'community' as const, community: c })),
            ...(discover.length > 0 ? [{ type: 'header' as const, title: uz.communities.discover }] : []),
            ...discover.map((c) => ({ type: 'community' as const, community: c })),
          ]}
          keyExtractor={(item, index) => (item.type === 'header' ? `h-${index}` : item.community.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title={uz.communities.emptyTitle}
              body={uz.communities.emptyBody}
            />
          }
          renderItem={({ item }) =>
            item.type === 'header' ? (
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {item.title}
              </AppText>
            ) : (
              <View style={styles.cardWrap}>
                <CommunityCard
                  community={item.community}
                  joined={joinedCommunityIds.includes(item.community.id)}
                  onPress={() =>
                    router.push({ pathname: '/community/[id]', params: { id: item.community.id } })
                  }
                  onToggleJoin={() => handleToggleJoin(item.community.id)}
                />
              </View>
            )
          }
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
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  padded: { paddingHorizontal: screenPadding },
  listContent: { paddingHorizontal: screenPadding, paddingBottom: spacing.giant },
  sectionTitle: { marginTop: spacing.md, marginBottom: spacing.sm },
  cardWrap: { marginBottom: spacing.sm },
});
