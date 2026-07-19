import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { ListingCard } from '@/components/cards/ListingCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { listingService } from '@/services/listingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';

export default function SavedListingsScreen() {
  const router = useRouter();
  const { savedListingIds, toggleSaved } = useContent();
  const { openMenu, element } = useListingMenu();
  const loader = useCallback(() => listingService.getListings(), []);
  const { data, loading, error, reload } = useAsyncData(loader);
  const saved = (data ?? []).filter((listing) => savedListingIds.includes(listing.id));

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.saved.title} />
      <Screen scroll>
        {loading ? <LoadingState /> : error ? <ErrorState onRetry={reload} /> : saved.length === 0 ? (
          <EmptyState icon="bookmark-outline" title={uz.saved.emptyTitle} body={uz.saved.emptyBody} />
        ) : (
          <View style={styles.cards}>
            {saved.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                saved
                onPress={() => router.push({ pathname: '/listing/[id]', params: { id: listing.id } })}
                onToggleSave={() => toggleSaved(listing.id)}
                onOpenMenu={() => openMenu(listing)}
              />
            ))}
          </View>
        )}
      </Screen>
      {element}
    </Screen>
  );
}

const styles = StyleSheet.create({ cards: { gap: spacing.sm, marginTop: spacing.md } });
