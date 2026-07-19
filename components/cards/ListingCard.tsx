import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { IconButton } from '@/components/buttons/IconButton';
import { colors, spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Listing } from '@/types';
import { getListingCategory } from '@/data/listingCategories';
import { formatPrice, relativeDay } from '@/utils/format';
import { useAppTheme } from '@/store/ThemeContext';

interface ListingCardProps {
  listing: Listing;
  saved: boolean;
  onPress: () => void;
  onToggleSave: () => void;
  /** Opens the shared action menu (three-dot and long-press). */
  onOpenMenu: () => void;
  /** 'tile' for carousels/grids, 'row' for vertical lists. */
  variant?: 'tile' | 'row';
}

function CoverPlaceholder({ listing, height, width }: { listing: Listing; height: number; width?: number }) {
  const { colors: themeColors } = useAppTheme();
  const category = getListingCategory(listing.categoryId);
  const coverColors = [listing.imageColors[0] ?? themeColors.brandDeepBlue, themeColors.surfaceElevated] as const;
  return (
    <LinearGradient
      colors={coverColors}
      style={[
        styles.cover,
        { height },
        width !== undefined ? { width } : null,
      ]}
    >
      <View style={styles.coverIcon}>
        <Ionicons
          name={category?.icon as keyof typeof Ionicons.glyphMap ?? 'image-outline'}
          size={26}
          color={themeColors.textOnPrimary}
        />
      </View>
      <View style={styles.badges}>
        {listing.urgent ? <StatusBadge label={uz.listings.urgentBadge} tone="error" /> : null}
        {listing.featured ? <StatusBadge label={uz.listings.featured} tone="premium" /> : null}
      </View>
    </LinearGradient>
  );
}

export function ListingCard({
  listing,
  saved,
  onPress,
  onToggleSave,
  onOpenMenu,
  variant = 'row',
}: ListingCardProps) {
  const { colors: themeColors } = useAppTheme();
  const price = formatPrice(listing.price, listing.currency, listing.negotiable);
  const meta = `${listing.city} · ${relativeDay(listing.createdAt)}`;

  if (variant === 'tile') {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onOpenMenu}
        delayLongPress={350}
        accessibilityRole="button"
        accessibilityLabel={listing.title}
        style={({ pressed }) => [
          styles.tile,
          shadows.card,
          { backgroundColor: themeColors.glass, borderColor: themeColors.border },
          pressed ? { opacity: 0.85 } : null,
        ]}
      >
        <CoverPlaceholder listing={listing} height={96} />
        <View style={styles.tileBody}>
          <AppText variant="bodyMedium" numberOfLines={2} style={styles.tileTitle}>
            {listing.title}
          </AppText>
          <AppText variant="bodyMedium" style={[styles.price, { color: themeColors.primaryDark }]}> 
            {price}
          </AppText>
          <AppText variant="smallCaption" color="textMuted" numberOfLines={1}>
            {meta}
          </AppText>
        </View>
        <View style={styles.tileSave}>
          <IconButton
            icon={saved ? 'bookmark' : 'bookmark-outline'}
            color={saved ? themeColors.primary : themeColors.textSecondary}
            onPress={onToggleSave}
            accessibilityLabel={saved ? uz.listings.unsave : uz.listings.save}
          />
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onOpenMenu}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityLabel={listing.title}
      style={({ pressed }) => [
        styles.rowCard,
        shadows.card,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        pressed ? { opacity: 0.85 } : null,
      ]}
    >
      <CoverPlaceholder listing={listing} height={116} width={104} />
      <View style={styles.rowBody}>
        <View style={styles.rowTitleLine}>
          <AppText variant="bodyMedium" numberOfLines={2} style={styles.rowTitle}>
            {listing.title}
          </AppText>
          <IconButton
            icon="ellipsis-horizontal"
            onPress={onOpenMenu}
            accessibilityLabel="Menyu"
            size={18}
            color={themeColors.textMuted}
          />
        </View>
        <AppText variant="bodyMedium" style={[styles.price, { color: themeColors.primaryDark }]}> 
          {price}
        </AppText>
        <View style={styles.rowMetaLine}>
          <AppText variant="caption" color="textMuted" numberOfLines={1} style={styles.rowMeta}>
            {meta}
          </AppText>
          <IconButton
            icon={saved ? 'bookmark' : 'bookmark-outline'}
            color={saved ? themeColors.primary : themeColors.textSecondary}
            onPress={onToggleSave}
            accessibilityLabel={saved ? uz.listings.unsave : uz.listings.save}
            size={18}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(7, 8, 13, 0.36)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  badges: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    flexDirection: 'row',
    gap: spacing.xxs,
  },
  tile: {
    width: 200,
    backgroundColor: colors.glass,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  tileBody: { padding: spacing.sm, gap: 2 },
  tileTitle: { minHeight: 40 },
  tileSave: { position: 'absolute', top: 2, right: 2 },
  price: { color: colors.primaryDark, fontWeight: '700' },
  rowCard: {
    flexDirection: 'row',
    backgroundColor: colors.glass,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  rowBody: { flex: 1, paddingVertical: spacing.xs, paddingLeft: spacing.sm, paddingRight: spacing.xxs },
  rowTitleLine: { flexDirection: 'row', alignItems: 'flex-start' },
  rowTitle: { flex: 1, paddingTop: spacing.xxs },
  rowMetaLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowMeta: { flex: 1 },
});
