import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Button } from '@/components/buttons/Button';
import { IconButton } from '@/components/buttons/IconButton';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SelectRow } from '@/components/forms/SelectRow';
import { CommunityFeatureRail, CommunityFeatureKey } from '@/components/community/CommunityFeatureRail';
import { GroupCard } from '@/components/cards/GroupCard';
import { ListingCard } from '@/components/cards/ListingCard';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { useToast } from '@/components/feedback/Toast';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing, radius, screenPadding } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { darken } from '@/utils/color';
import { uz } from '@/constants/strings';
import { communityService } from '@/services/communityService';
import { listingService } from '@/services/listingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { countryFlag } from '@/data/countries';
import { formatCount } from '@/utils/format';

export default function CommunityDetailScreen() {
  const { colors } = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { joinedCommunityIds, toggleJoinedCommunity, savedListingIds, toggleSaved } = useContent();
  const { showToast } = useToast();
  const { openMenu, element: listingMenu } = useListingMenu();
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);

  const loader = useCallback(async () => {
    const [community, groups, listings] = await Promise.all([
      communityService.getCommunity(id ?? ''),
      communityService.getGroups(id ?? ''),
      listingService.getListings(),
    ]);
    return { community, groups, listings: listings.slice(0, 4) };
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
  if (error || !data?.community) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <ErrorState onRetry={reload} />
      </Screen>
    );
  }

  const community = data.community;
  const joined = joinedCommunityIds.includes(community.id);

  const openFeature = (feature: CommunityFeatureKey) => {
    if (feature === 'housing' || feature === 'jobs') {
      router.push({ pathname: '/(tabs)/listings', params: { category: feature === 'housing' ? 'housing' : 'job' } });
      return;
    }
    if (feature === 'culture') {
      router.push({ pathname: '/community/[id]/events', params: { id: community.id } });
      return;
    }
    if (feature === 'verified') {
      router.push({ pathname: '/community/[id]/members', params: { id: community.id } });
      return;
    }
    router.push({
      pathname: '/search',
      params: { q: feature === 'study' ? 'universitet' : 'til', tab: feature === 'study' ? 'listings' : 'groups' },
    });
  };

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={community.name}
        right={
          <IconButton
            icon="ellipsis-horizontal"
            onPress={() => setMenuVisible(true)}
            accessibilityLabel="Menyu"
          />
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Cover */}
        <LinearGradient
          colors={[community.coverColor, darken(community.coverColor, 0.38)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cover}
        >
          <Ionicons name="people" size={132} color="rgba(255,255,255,0.14)" style={styles.coverWatermark} />
          <AppText style={styles.coverFlags}>
            {countryFlag(community.originCountry)} → {countryFlag(community.currentCountry)}
          </AppText>
        </LinearGradient>

        <View style={styles.padded}>
          <View style={styles.titleRow}>
            <AppText variant="title" style={styles.title}>
              {community.name}
            </AppText>
            {community.verified ? (
              <Ionicons name="checkmark-circle" size={22} color={colors.verified} />
            ) : null}
          </View>
          <AppText variant="caption" color="textSecondary">
            {formatCount(community.memberCount)} {uz.common.members}
            {community.city ? ` · ${community.city}` : ''}
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.description}>
            {community.description}
          </AppText>

          <View style={styles.actions}>
            <Button
              label={joined ? uz.communities.joined : uz.communities.join}
              onPress={() => {
                toggleJoinedCommunity(community.id);
                showToast(joined ? uz.communities.leftToast : uz.communities.joinedToast);
              }}
              variant={joined ? 'secondary' : 'primary'}
              icon={joined ? 'checkmark' : undefined}
              style={styles.joinButton}
              fullWidth={false}
            />
            <Button
              label={uz.communities.invite}
              onPress={() => showToast(uz.actions.sharedToast, 'info')}
              variant="outline"
              fullWidth={false}
              style={styles.inviteButton}
            />
          </View>

          {/* Section links */}
          <SelectRow
            label={uz.communities.membersTitle}
            icon="people-outline"
            onPress={() => router.push({ pathname: '/community/[id]/members', params: { id: community.id } })}
          />
          <SelectRow
            label={uz.communities.announcements}
            icon="megaphone-outline"
            onPress={() =>
              router.push({ pathname: '/community/[id]/announcements', params: { id: community.id } })
            }
          />
          <SelectRow
            label={uz.communities.events}
            icon="calendar-outline"
            onPress={() => router.push({ pathname: '/community/[id]/events', params: { id: community.id } })}
          />
          <SelectRow
            label={uz.communities.rules}
            icon="document-text-outline"
            onPress={() => router.push({ pathname: '/community/[id]/rules', params: { id: community.id } })}
          />

          <View style={styles.section}>
            <SectionHeader title={uz.communities.opportunities} />
            <CommunityFeatureRail onSelect={openFeature} />
          </View>

          {/* Groups */}
          {data.groups.length > 0 ? (
            <View style={styles.section}>
              <SectionHeader title={uz.communities.groups} />
              {data.groups.map((g) => (
                <GroupCard
                  key={g.id}
                  group={g}
                  onPress={() => router.push({ pathname: '/group/[id]', params: { id: g.id } })}
                />
              ))}
            </View>
          ) : null}

          {/* Listings preview */}
          <View style={styles.section}>
            <SectionHeader title={uz.communities.listings} onSeeAll={() => router.push('/(tabs)/listings')} />
            <View style={styles.listingStack}>
              {data.listings.map((l) => (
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
        </View>
      </ScrollView>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title={community.name}
        actions={[
          {
            key: 'share',
            label: uz.common.share,
            icon: 'share-outline',
            onPress: () => showToast(uz.actions.sharedToast, 'info'),
          },
          {
            key: 'mute',
            label: uz.communities.mute,
            icon: 'notifications-off-outline',
            onPress: () => showToast(uz.communities.mute),
          },
          ...(joined
            ? [
                {
                  key: 'leave',
                  label: uz.communities.leave,
                  icon: 'exit-outline' as const,
                  onPress: () => {
                    toggleJoinedCommunity(community.id);
                    showToast(uz.communities.leftToast);
                  },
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
        targetType="community"
        targetId={community.id}
      />
      {listingMenu}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.giant },
  cover: {
    height: 144,
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  coverFlags: { fontSize: 26 },
  coverWatermark: { position: 'absolute', right: -20, bottom: -30 },
  padded: { paddingHorizontal: screenPadding },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  title: { flexShrink: 1 },
  description: { marginTop: spacing.sm },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginVertical: spacing.md,
  },
  joinButton: { flex: 1 },
  inviteButton: { flex: 1 },
  section: { marginTop: spacing.lg },
  listingStack: { gap: spacing.sm },
});
