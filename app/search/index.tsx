import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { IconButton } from '@/components/buttons/IconButton';
import { SearchBar } from '@/components/forms/SearchBar';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { PersonCard } from '@/components/cards/PersonCard';
import { CommunityCard } from '@/components/cards/CommunityCard';
import { GroupCard } from '@/components/cards/GroupCard';
import { ListingCard } from '@/components/cards/ListingCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { peopleService } from '@/services/peopleService';
import { communityService } from '@/services/communityService';
import { listingService } from '@/services/listingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';

type ResultTab = 'people' | 'communities' | 'groups' | 'listings';
const TABS: ResultTab[] = ['people', 'communities', 'groups', 'listings'];

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; tab?: ResultTab }>();
  const initialQuery = params.q ?? '';
  const initialTab = params.tab && TABS.includes(params.tab) ? params.tab : 'people';
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [tab, setTab] = useState<ResultTab>(initialTab);
  const [recent, setRecent] = useState<string[]>([]);
  const {
    joinedCommunityIds,
    toggleJoinedCommunity,
    savedListingIds,
    toggleSaved,
    hiddenListingIds,
  } = useContent();
  const { openMenu, element } = useListingMenu();

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = query.trim();
      setDebouncedQuery(value);
      if (value) setRecent((current) => [value, ...current.filter((item) => item !== value)].slice(0, 5));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const loader = useCallback(async () => {
    const [people, communities, groups, listings] = await Promise.all([
      peopleService.searchPeople(debouncedQuery),
      communityService.getCommunities(),
      communityService.getGroups(),
      listingService.searchListings(debouncedQuery),
    ]);
    const q = debouncedQuery.toLowerCase();
    return {
      people,
      communities: communities.filter((community) =>
        !q || community.name.toLowerCase().includes(q) || community.description.toLowerCase().includes(q),
      ),
      groups: groups.filter((group) =>
        !q || group.name.toLowerCase().includes(q) || group.description.toLowerCase().includes(q),
      ),
      listings: listings.filter((listing) => !hiddenListingIds.includes(listing.id)),
    };
  }, [debouncedQuery, hiddenListingIds]);
  const { data, loading, error, reload } = useAsyncData(loader);

  const activeCount = useMemo(() => data?.[tab].length ?? 0, [data, tab]);

  const chooseQuery = (value: string) => {
    setQuery(value);
    setDebouncedQuery(value);
  };

  const results = () => {
    if (loading) return <LoadingState />;
    if (error || !data) return <ErrorState onRetry={reload} />;
    if (activeCount === 0) {
      return <EmptyState icon="search-outline" title={uz.common.emptySearch} body={uz.common.emptySearchBody} />;
    }
    if (tab === 'people') {
      return <View style={styles.stack}>{data.people.map((person) => (
        <PersonCard key={person.id} person={person} onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} />
      ))}</View>;
    }
    if (tab === 'communities') {
      return <View style={styles.stack}>{data.communities.map((community) => (
        <CommunityCard
          key={community.id}
          community={community}
          joined={joinedCommunityIds.includes(community.id)}
          onToggleJoin={() => toggleJoinedCommunity(community.id)}
          onPress={() => router.push({ pathname: '/community/[id]', params: { id: community.id } })}
        />
      ))}</View>;
    }
    if (tab === 'groups') {
      return <View style={styles.stack}>{data.groups.map((group) => (
        <GroupCard key={group.id} group={group} onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })} />
      ))}</View>;
    }
    return <View style={styles.stack}>{data.listings.map((listing) => (
      <ListingCard
        key={listing.id}
        listing={listing}
        saved={savedListingIds.includes(listing.id)}
        onToggleSave={() => toggleSaved(listing.id)}
        onOpenMenu={() => openMenu(listing)}
        onPress={() => router.push({ pathname: '/listing/[id]', params: { id: listing.id } })}
      />
    ))}</View>;
  };

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={uz.search.title}
        right={
          <IconButton icon="options-outline" onPress={() => router.push('/search/filters')} accessibilityLabel={uz.search.filters} />
        }
      />
      <Screen scroll>
        <SearchBar value={query} onChangeText={setQuery} placeholder={uz.search.placeholder} autoFocus />
        {!debouncedQuery ? (
          <>
            {recent.length > 0 ? (
              <View style={styles.section}>
                <AppText variant="sectionTitle">{uz.search.recent}</AppText>
                <View style={styles.chips}>{recent.map((item) => <Chip key={item} label={item} onPress={() => chooseQuery(item)} />)}</View>
              </View>
            ) : null}
            <View style={styles.section}>
              <AppText variant="sectionTitle">{uz.search.suggested}</AppText>
              <View style={styles.chips}>{uz.search.suggestedQueries.map((item) => <Chip key={item} label={item} onPress={() => chooseQuery(item)} />)}</View>
            </View>
            <View style={styles.section}>
              <AppText variant="sectionTitle">{uz.search.trending}</AppText>
              <View style={styles.chips}>{uz.search.trendingQueries.map((item) => <Chip key={item} label={item} onPress={() => chooseQuery(item)} />)}</View>
            </View>
          </>
        ) : (
          <>
            <View style={[styles.chips, styles.tabs]}>
              {TABS.map((item) => (
                <Chip key={item} label={uz.search.tabs[item]} selected={tab === item} onPress={() => setTab(item)} />
              ))}
            </View>
            <View style={styles.results}>{results()}</View>
          </>
        )}
      </Screen>
      {element}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm, marginTop: spacing.xl },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tabs: { marginTop: spacing.lg },
  results: { marginTop: spacing.md },
  stack: { gap: spacing.sm },
});
