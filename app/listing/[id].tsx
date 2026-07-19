import React, { useCallback, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Divider } from '@/components/common/Divider';
import { Button } from '@/components/buttons/Button';
import { IconButton } from '@/components/buttons/IconButton';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SelectRow } from '@/components/forms/SelectRow';
import { ListingCard } from '@/components/cards/ListingCard';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { useToast } from '@/components/feedback/Toast';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing, radius, screenPadding, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { listingService } from '@/services/listingService';
import { peopleService } from '@/services/peopleService';
import { messagingService } from '@/services/messagingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { getListingCategory } from '@/data/listingCategories';
import { formatDate, formatPrice, formatCount } from '@/utils/format';

export default function ListingDetailScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { savedListingIds, toggleSaved } = useContent();
  const { showToast } = useToast();
  const { openMenu, element: listingMenu } = useListingMenu();
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);

  const loader = useCallback(async () => {
    const listing = await listingService.getListing(id ?? '');
    if (!listing) return null;
    const [author, related] = await Promise.all([
      peopleService.getPerson(listing.authorId),
      listingService.getRelated(listing),
    ]);
    return { listing, author, related };
  }, [id]);
  const { data, loading, error, reload } = useAsyncData(loader);

  if (loading) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <LoadingState />
      </Screen>
    );
  }
  if (error || !data) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <ErrorState onRetry={reload} />
      </Screen>
    );
  }

  const { listing, author, related } = data;
  const saved = savedListingIds.includes(listing.id);
  const category = getListingCategory(listing.categoryId);

  const openChat = async () => {
    if (!author) return;
    setOpeningChat(true);
    const conversation = await messagingService.openConversationWith(author.id);
    setOpeningChat(false);
    router.push({ pathname: '/chat/[id]', params: { id: conversation.id } });
  };

  return (
    <Screen padded={false}>
      <ScreenHeader
        right={
          <>
            <IconButton
              icon={saved ? 'bookmark' : 'bookmark-outline'}
              color={saved ? colors.primary : colors.textPrimary}
              onPress={() => {
                toggleSaved(listing.id);
                showToast(saved ? uz.listings.unsave : uz.listings.saved);
              }}
              accessibilityLabel={saved ? uz.listings.unsave : uz.listings.save}
            />
            <IconButton
              icon="ellipsis-horizontal"
              onPress={() => setMenuVisible(true)}
              accessibilityLabel="Menyu"
            />
          </>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Gallery placeholder */}
        <FlatList
          horizontal
          data={listing.imageColors}
          keyExtractor={(color, i) => `${color}-${i}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.gallery}
          renderItem={({ item: color }) => (
            <View style={[styles.galleryImage, { backgroundColor: color }]}>
              <Ionicons
                name={(category?.icon ?? 'image-outline') as keyof typeof Ionicons.glyphMap}
                size={40}
                color="rgba(18,26,22,0.3)"
              />
            </View>
          )}
        />

        <View style={styles.padded}>
          <View style={styles.badges}>
            {listing.urgent ? <StatusBadge label={uz.listings.urgentBadge} tone="error" /> : null}
            {listing.featured ? <StatusBadge label={uz.listings.featured} tone="premium" /> : null}
            <StatusBadge label={category?.name ?? ''} tone="neutral" />
          </View>

          <AppText variant="title" style={styles.title}>
            {listing.title}
          </AppText>
          <AppText variant="largeTitle" style={styles.price}>
            {formatPrice(listing.price, listing.currency, listing.negotiable)}
          </AppText>

          <View style={styles.metaRow}>
            <AppText variant="caption" color="textMuted">
              {uz.listings.postedOn}: {formatDate(listing.createdAt)}
            </AppText>
            <AppText variant="caption" color="textMuted">
              {formatCount(listing.viewCount)} {uz.listings.views}
            </AppText>
          </View>

          <Divider gap="md" />

          <AppText variant="body" color="textSecondary" style={styles.description}>
            {listing.description}
          </AppText>

          {/* Location */}
          <View style={styles.locationBox}>
            <Ionicons name="location-outline" size={20} color={colors.primary} />
            <View style={styles.locationText}>
              <AppText variant="bodyMedium">
                {listing.city}
                {listing.district ? `, ${listing.district}` : ''}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {uz.listings.exactLocationHidden}
              </AppText>
            </View>
          </View>

          {/* Author */}
          {author ? (
            <SelectRow
              label={author.fullName}
              description={author.profession}
              icon="person-circle-outline"
              onPress={() => router.push({ pathname: '/person/[id]', params: { id: author.id } })}
            />
          ) : null}

          {/* Contact */}
          <View style={styles.contactRow}>
            {listing.contactMethods.includes('chat') ? (
              <Button
                label={uz.listings.writeMessage}
                onPress={openChat}
                loading={openingChat}
                icon="chatbubble-outline"
                style={styles.contactButton}
                fullWidth={false}
              />
            ) : null}
            {listing.contactMethods.includes('phone') ? (
              <Button
                label={uz.listings.contact}
                onPress={() => showToast(uz.listings.contact, 'info')}
                variant="outline"
                icon="call-outline"
                style={styles.contactButton}
                fullWidth={false}
              />
            ) : null}
          </View>

          {/* Related */}
          {related.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.listings.relatedListings}
              </AppText>
              <View style={styles.relatedStack}>
                {related.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    saved={savedListingIds.includes(l.id)}
                    onPress={() => router.push({ pathname: '/listing/[id]', params: { id: l.id } })}
                    onToggleSave={() => toggleSaved(l.id)}
                    onOpenMenu={() => openMenu(l)}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title={listing.title}
        actions={[
          {
            key: 'share',
            label: uz.common.share,
            icon: 'share-outline',
            onPress: () => showToast(uz.actions.sharedToast, 'info'),
          },
          ...(author
            ? [
                {
                  key: 'author',
                  label: uz.actions.viewAuthor,
                  icon: 'person-outline' as const,
                  onPress: () => router.push({ pathname: '/person/[id]', params: { id: author.id } }),
                },
              ]
            : []),
          {
            key: 'report',
            label: uz.common.report,
            icon: 'flag-outline',
            destructive: true,
            onPress: () => setReportVisible(true),
          },
        ]}
      />
      <ReportSheet
        visible={reportVisible}
        onClose={() => setReportVisible(false)}
        targetType="listing"
        targetId={listing.id}
      />
      {listingMenu}
    </Screen>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
  content: { paddingBottom: spacing.giant },
  gallery: { paddingHorizontal: screenPadding, gap: spacing.xs, paddingVertical: spacing.sm },
  galleryImage: {
    width: 280,
    height: 200,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padded: { paddingHorizontal: screenPadding },
  badges: { flexDirection: 'row', gap: spacing.xxs, marginTop: spacing.xs, flexWrap: 'wrap' },
  title: { marginTop: spacing.sm },
  price: { color: colors.primaryDark, marginTop: spacing.xxs },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  description: { marginBottom: spacing.md },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  locationText: { flex: 1, gap: 2 },
  contactRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  contactButton: { flex: 1 },
  section: { marginTop: spacing.xl },
  sectionTitle: { marginBottom: spacing.sm },
  relatedStack: { gap: spacing.sm },
});
