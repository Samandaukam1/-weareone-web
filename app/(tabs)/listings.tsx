import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { SearchBar } from '@/components/forms/SearchBar';
import { ListingCard } from '@/components/cards/ListingCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListSkeleton } from '@/components/feedback/LoadingState';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing, radius, screenPadding, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { listingService } from '@/services/listingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { ListingPrimaryCategory } from '@/types';
import { iconColorFor } from '@/utils/color';
import { GradientBackground } from '@/components/brand/GradientBackground';
import { useAppTheme } from '@/store/ThemeContext';

const PRIMARY: { key: ListingPrimaryCategory | 'all'; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'all', label: uz.notifications.categories.all, icon: 'grid-outline' },
  { key: 'job', label: uz.listings.job, icon: 'briefcase-outline' },
  { key: 'housing', label: uz.listings.housing, icon: 'home-outline' },
  { key: 'vehicle', label: uz.listings.vehicle, icon: 'car-outline' },
  { key: 'other', label: uz.listings.other, icon: 'apps-outline' },
];

export default function ListingsScreen() {
  const router = useRouter();
  const { colors: themeColors } = useAppTheme();
  const { category: requestedCategory } = useLocalSearchParams<{ category?: string }>();
  const insets = useSafeAreaInsets();
  const { savedListingIds, toggleSaved, hiddenListingIds } = useContent();
  const { openMenu, element: listingMenu } = useListingMenu();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ListingPrimaryCategory | 'all'>('all');

  useEffect(() => {
    if (requestedCategory && PRIMARY.some((item) => item.key === requestedCategory)) {
      setCategory(requestedCategory as ListingPrimaryCategory | 'all');
    }
  }, [requestedCategory]);

  const loader = useCallback(() => listingService.getListings(), []);
  const { data, loading, error, reload } = useAsyncData(loader);

  const filtered = useMemo(() => {
    if (!data) return [];
    let list = data.filter((l) => !hiddenListingIds.includes(l.id));
    if (category !== 'all') list = list.filter((l) => l.primaryCategory === category);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((l) => l.title.toLowerCase().includes(q));
    return list;
  }, [data, category, query, hiddenListingIds]);

  return (
    <GradientBackground decorative>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
        <AppText variant="largeTitle">{uz.listings.title}</AppText>
        <SearchBar value={query} onChangeText={setQuery} placeholder={uz.listings.searchPlaceholder} />
        </View>

        <View style={styles.categoryRow}>
        {PRIMARY.map((cat) => {
          const selected = category === cat.key;
          const onPress = () => {
            if (cat.key === 'other') {
              setCategory('other');
              router.push('/listing/category');
              return;
            }
            setCategory(cat.key);
          };
          return (
            <Pressable
              key={cat.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={cat.label}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.categoryItem,
                {
                  backgroundColor: selected ? themeColors.primaryLight : themeColors.glass,
                  borderColor: selected ? themeColors.primary : themeColors.border,
                },
                pressed ? { opacity: 0.7 } : null,
              ]}
            >
              <Ionicons name={cat.icon} size={20} color={iconColorFor(cat.icon)} />
              <AppText
                variant="smallCaption"
                style={{ color: selected ? themeColors.primaryDark : themeColors.textSecondary }}
                numberOfLines={1}
              >
                {cat.label}
              </AppText>
            </Pressable>
          );
        })}
        </View>

        {loading ? (
        <View style={styles.padded}>
          <ListSkeleton rows={5} />
        </View>
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(l) => l.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState icon="pricetags-outline" title={uz.listings.emptyTitle} body={uz.listings.emptyBody} />
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <ListingCard
                listing={item}
                saved={savedListingIds.includes(item.id)}
                onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
                onToggleSave={() => toggleSaved(item.id)}
                onOpenMenu={() => openMenu(item)}
              />
            </View>
          )}
        />
        )}

      {/* Floating post button */}
        <Pressable
        onPress={() => router.push('/listing/create')}
        accessibilityRole="button"
        accessibilityLabel={uz.listings.post}
        style={({ pressed }) => [
          styles.fab,
          shadows.floatingButton,
          { bottom: spacing.lg, backgroundColor: pressed ? themeColors.primaryPressed : themeColors.primary },
        ]}
      >
        <Ionicons name="add" size={24} color={themeColors.textOnPrimary} />
        <AppText variant="button" style={{ color: themeColors.textOnPrimary }}>
          {uz.listings.post}
        </AppText>
        </Pressable>
        {listingMenu}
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
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  categoryItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  padded: { paddingHorizontal: screenPadding },
  listContent: { paddingHorizontal: screenPadding, paddingBottom: 120 },
  cardWrap: { marginBottom: spacing.sm },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 48,
    overflow: 'hidden',
  },
});
