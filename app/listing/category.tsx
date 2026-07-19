import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { ListingCard } from '@/components/cards/ListingCard';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { radius, spacing, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { iconColorFor, withAlpha } from '@/utils/color';
import { otherCategorySections } from '@/data/listingCategories';
import { listingService } from '@/services/listingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';

export default function ListingCategoryScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { purpose } = useLocalSearchParams<{ purpose?: string }>();
  const creating = purpose === 'create';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { savedListingIds, toggleSaved, hiddenListingIds } = useContent();
  const { openMenu, element } = useListingMenu();
  const sections = useMemo(() => otherCategorySections(), []);
  const loader = useCallback(() => listingService.getListings('other'), []);
  const { data, loading, error, reload } = useAsyncData(loader);
  const filtered = (data ?? []).filter(
    (listing) => listing.categoryId === selectedId && !hiddenListingIds.includes(listing.id),
  );

  const select = (categoryId: string) => {
    if (creating) {
      router.push({ pathname: '/listing/create', params: { categoryId } });
      return;
    }
    setSelectedId(categoryId);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.listings.categoryCatalogue} />
      <Screen scroll safeBottom>
        <AppText color="textSecondary" style={styles.hint}>{uz.listings.catalogueHint}</AppText>
        {sections.map((section) => (
          <View key={section.section} style={styles.section}>
            <AppText variant="sectionTitle">{section.section}</AppText>
            <View style={styles.rows}>
              {section.items.map((category) => {
                const selected = selectedId === category.id;
                return (
                  <Pressable
                    key={category.id}
                    onPress={() => select(category.id)}
                    accessibilityRole="button"
                    accessibilityLabel={category.name}
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.row,
                      selected ? styles.selected : null,
                      pressed ? styles.pressed : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.rowIcon,
                        { backgroundColor: withAlpha(iconColorFor(category.icon), 0.14) },
                      ]}
                    >
                      <Ionicons
                        name={category.icon as keyof typeof Ionicons.glyphMap}
                        size={20}
                        color={iconColorFor(category.icon)}
                      />
                    </View>
                    <AppText variant="bodyMedium" style={styles.flex}>{category.name}</AppText>
                    <Ionicons
                      name={creating ? 'chevron-forward' : selected ? 'checkmark-circle' : 'chevron-down'}
                      size={20}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        {!creating && selectedId ? (
          <View style={styles.results}>
            <AppText variant="sectionTitle">{uz.listings.browseCategory}</AppText>
            {loading ? <LoadingState /> : error ? <ErrorState onRetry={reload} /> : filtered.length === 0 ? (
              <EmptyState compact title={uz.listings.emptyTitle} body={uz.listings.emptyBody} />
            ) : (
              <View style={styles.cards}>
                {filtered.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    saved={savedListingIds.includes(listing.id)}
                    onPress={() => router.push({ pathname: '/listing/[id]', params: { id: listing.id } })}
                    onToggleSave={() => toggleSaved(listing.id)}
                    onOpenMenu={() => openMenu(listing)}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}
      </Screen>
      {element}
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  hint: { marginTop: spacing.md },
  section: { gap: spacing.xs, marginTop: spacing.xl },
  rows: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  row: {
    minHeight: spacing.giant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    backgroundColor: colors.background,
  },
  selected: { backgroundColor: colors.primaryLight },
  pressed: { opacity: 0.75 },
  rowIcon: {
    width: spacing.xxl,
    height: spacing.xxl,
    borderRadius: radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1 },
  results: { gap: spacing.md, marginTop: spacing.xxl },
  cards: { gap: spacing.sm },
});
