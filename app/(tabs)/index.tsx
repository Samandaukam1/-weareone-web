import React, { useCallback } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { SectionHeader } from '@/components/common/SectionHeader';
import { SearchBar } from '@/components/forms/SearchBar';
import { GlowBorder } from '@/components/brand/GlowBorder';
import { TypewriterText } from '@/components/brand/TypewriterText';
import { IconButton } from '@/components/buttons/IconButton';
import { PersonCard } from '@/components/cards/PersonCard';
import { ListingCard } from '@/components/cards/ListingCard';
import { GroupCard } from '@/components/cards/GroupCard';
import { EventCard } from '@/components/cards/EventCard';
import { AnnouncementCard } from '@/components/cards/AnnouncementCard';
import { LoadingState, ListSkeleton } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing, radius, shadows, screenPadding } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { peopleService } from '@/services/peopleService';
import { listingService } from '@/services/listingService';
import { communityService } from '@/services/communityService';
import { notificationService } from '@/services/notificationService';
import { messagingService } from '@/services/messagingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useProfile } from '@/store/ProfileContext';
import { useContent } from '@/store/ContentContext';
import { formatCount } from '@/utils/format';
import { getCommunity } from '@/data/mockCommunities';
import { countryFlag } from '@/data/countries';
import { useAppTheme } from '@/store/ThemeContext';

/** Fixed logo-family gradient for the home community card — never changes. */
const HOME_COMMUNITY_GRADIENT = ['#087DFF', '#7225FF'] as const;

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return uz.home.greetingMorning;
  if (hour < 18) return uz.home.greetingDay;
  return uz.home.greetingEvening;
}

const loadHome = async () => {
  const [people, listings, groups, events, announcements, notifications, conversations] =
    await Promise.all([
      peopleService.getPeople(),
      listingService.getFeatured(),
      communityService.getGroups(),
      communityService.getEvents(),
      communityService.getAnnouncements(),
      notificationService.getNotifications(),
      messagingService.getConversations(),
    ]);
  return { people, listings, groups, events, announcements, notifications, conversations };
};

export default function HomeScreen() {
  const router = useRouter();
  const { colors: themeColors } = useAppTheme();
  const { profile } = useProfile();
  const { savedListingIds, toggleSaved, joinedCommunityIds, readNotificationIds, hiddenListingIds } =
    useContent();
  const { openMenu, element: listingMenu } = useListingMenu();

  const loader = useCallback(loadHome, []);
  const { data, loading, error, reload } = useAsyncData(loader);

  const community = joinedCommunityIds.map(getCommunity).find(Boolean);

  const quickActions = [
    {
      key: 'help',
      label: uz.home.askHelp,
      icon: 'hand-left' as const,
      gradient: ['#FF6900', '#FFB000'] as const,
      onPress: () => router.push('/help-request/create'),
    },
    {
      key: 'listing',
      label: uz.home.postListing,
      icon: 'add-circle' as const,
      gradient: ['#087DFF', '#083DDD'] as const,
      onPress: () => router.push('/listing/create'),
    },
    {
      key: 'person',
      label: uz.home.findPerson,
      icon: 'search' as const,
      gradient: ['#21C5F6', '#087DFF'] as const,
      onPress: () => router.push('/(tabs)/people'),
    },
    {
      key: 'group',
      label: uz.home.createGroup,
      icon: 'people-circle' as const,
      gradient: ['#7225FF', '#FF3FA4'] as const,
      onPress: () => router.push('/group/create'),
    },
  ];

  const unreadNotifications = data
    ? data.notifications.filter((n) => !n.read && !readNotificationIds.includes(n.id)).length
    : 0;
  const unreadMessages = data
    ? data.conversations.reduce((sum, c) => sum + c.unreadCount, 0)
    : 0;

  return (
    <Screen padded={false} safeTop decorative>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          accessibilityRole="button"
          accessibilityLabel={uz.tabs.profile}
        >
          <Avatar name={profile.fullName} color={profile.avatarColor} uri={profile.avatarUrl} size="md" />
        </Pressable>
        <View style={styles.headerText}>
          <AppText variant="caption" color="textSecondary">
            {greeting()},
          </AppText>
          <AppText variant="cardTitle" numberOfLines={1}>
            {profile.fullName.split(' ')[0]}
          </AppText>
        </View>
        <IconButton
          icon="chatbubbles-outline"
          onPress={() => router.push('/messages')}
          accessibilityLabel={uz.messages.title}
          badgeCount={unreadMessages}
        />
        <IconButton
          icon="notifications-outline"
          onPress={() => router.push('/notifications')}
          accessibilityLabel={uz.notifications.title}
          badgeCount={unreadNotifications}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.padded}>
          <GlowBorder>
            <SearchBar
              value=""
              onChangeText={() => {}}
              placeholder={uz.search.placeholder}
              onPressAsButton={() => router.push('/search')}
              placeholderNode={
                <TypewriterText words={[uz.tabs.people, uz.groups.title, uz.tabs.listings]} />
              }
            />
          </GlowBorder>
        </View>

        {/* Quick actions */}
        <View style={styles.quickGrid}>
          {quickActions.map((action, index) => (
            <GlowBorder
              key={action.key}
              style={styles.quickWrap}
              duration={2600 + index * 300}
              cometColors={action.gradient}
            >
              <Pressable
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={({ pressed }) => [
                  styles.quickItem,
                  { backgroundColor: themeColors.surface },
                  pressed ? { opacity: 0.75 } : null,
                ]}
              >
                <LinearGradient
                  colors={[...action.gradient]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.quickIcon}
                >
                  <Ionicons name={action.icon} size={22} color="#FFFFFF" />
                </LinearGradient>
                <AppText variant="smallCaption" color="textSecondary" align="center" numberOfLines={2}>
                  {action.label.replace(' ', '\n')}
                </AppText>
              </Pressable>
            </GlowBorder>
          ))}
        </View>

        {/* Current community */}
        {community ? (
          <Pressable
            onPress={() => router.push({ pathname: '/community/[id]', params: { id: community.id } })}
            accessibilityRole="button"
            accessibilityLabel={community.name}
            style={({ pressed }) => [styles.communityBanner, shadows.card, pressed ? { opacity: 0.92 } : null]}
          >
            <LinearGradient
              colors={HOME_COMMUNITY_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.communityCard}
            >
              <Ionicons
                name="people"
                size={104}
                color="rgba(255,255,255,0.14)"
                style={styles.communityWatermark}
              />
              <View style={styles.communityTopRow}>
                <View style={styles.communityFlagChip}>
                  <AppText style={styles.communityFlags} accessibilityElementsHidden>
                    {countryFlag(community.originCountry)} {countryFlag(community.currentCountry)}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.9)" />
              </View>
              <View style={styles.communityBottom}>
                <AppText variant="smallCaption" style={styles.communityLabel}>
                  {uz.home.yourCommunity}
                </AppText>
                <AppText variant="sectionTitle" style={styles.communityTitle} numberOfLines={1}>
                  {community.name}
                </AppText>
                <AppText variant="caption" style={styles.communityMeta}>
                  {formatCount(community.memberCount)} {uz.common.members}
                </AppText>
              </View>
            </LinearGradient>
          </Pressable>
        ) : null}

        {loading ? (
          <View style={styles.padded}>
            <ListSkeleton rows={6} />
          </View>
        ) : null}
        {error ? <ErrorState onRetry={reload} /> : null}

        {data && !loading && !error ? (
          <>
            {/* Announcements */}
            <View style={styles.section}>
              <View style={styles.padded}>
                <SectionHeader
                  title={uz.home.announcements}
                  onSeeAll={() =>
                    router.push({ pathname: '/community/[id]/announcements', params: { id: 'c-uz-us-ny' } })
                  }
                />
                <View style={styles.stack}>
                  {data.announcements
                    .filter((a) => a.important)
                    .slice(0, 2)
                    .map((a) => (
                      <AnnouncementCard
                        key={a.id}
                        announcement={a}
                        onPress={() =>
                          router.push({ pathname: '/community/[id]/announcements', params: { id: a.communityId } })
                        }
                      />
                    ))}
                </View>
              </View>
            </View>

            {/* Recommended people */}
            <View style={styles.section}>
              <View style={styles.padded}>
                <SectionHeader title={uz.home.recommendedPeople} onSeeAll={() => router.push('/(tabs)/people')} />
              </View>
              <FlatList
                horizontal
                data={data.people.slice(0, 6)}
                keyExtractor={(p) => p.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
                renderItem={({ item }) => (
                  <PersonCard
                    person={item}
                    variant="card"
                    onPress={() => router.push({ pathname: '/person/[id]', params: { id: item.id } })}
                  />
                )}
              />
            </View>

            {/* Helpers nearby */}
            <View style={[styles.section, styles.padded]}>
              <SectionHeader title={uz.home.helpersNearby} onSeeAll={() => router.push('/(tabs)/people')} />
              {data.people
                .filter((p) => p.availability === 'available' && p.currentCity === profile.currentCity)
                .slice(0, 3)
                .map((p) => (
                  <PersonCard
                    key={p.id}
                    person={p}
                    onPress={() => router.push({ pathname: '/person/[id]', params: { id: p.id } })}
                  />
                ))}
            </View>

            {/* Popular listings */}
            <View style={styles.section}>
              <View style={styles.padded}>
                <SectionHeader title={uz.home.popularListings} onSeeAll={() => router.push('/(tabs)/listings')} />
              </View>
              <FlatList
                horizontal
                data={data.listings.filter((l) => !hiddenListingIds.includes(l.id))}
                keyExtractor={(l) => l.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
                renderItem={({ item }) => (
                  <ListingCard
                    listing={item}
                    variant="tile"
                    saved={savedListingIds.includes(item.id)}
                    onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
                    onToggleSave={() => toggleSaved(item.id)}
                    onOpenMenu={() => openMenu(item)}
                  />
                )}
              />
            </View>

            {/* Recommended groups */}
            <View style={[styles.section, styles.padded]}>
              <SectionHeader title={uz.home.recommendedGroups} onSeeAll={() => router.push('/(tabs)/communities')} />
              {data.groups.slice(0, 3).map((g) => (
                <GroupCard
                  key={g.id}
                  group={g}
                  onPress={() => router.push({ pathname: '/group/[id]', params: { id: g.id } })}
                />
              ))}
            </View>

            {/* Upcoming events */}
            <View style={[styles.section, styles.padded]}>
              <SectionHeader
                title={uz.home.upcomingEvents}
                onSeeAll={() =>
                  router.push({ pathname: '/community/[id]/events', params: { id: 'c-uz-us-ny' } })
                }
              />
              {data.events.slice(0, 3).map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  onPress={() =>
                    router.push({ pathname: '/community/[id]/events', params: { id: e.communityId } })
                  }
                />
              ))}
            </View>

            {/* New members */}
            <View style={styles.section}>
              <View style={styles.padded}>
                <SectionHeader title={uz.home.newMembers} onSeeAll={() => router.push('/(tabs)/people')} />
              </View>
              <FlatList
                horizontal
                data={[...data.people]
                  .sort((a, b) => b.memberSince.localeCompare(a.memberSince))
                  .slice(0, 6)}
                keyExtractor={(p) => p.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
                renderItem={({ item }) => (
                  <PersonCard
                    person={item}
                    variant="card"
                    onPress={() => router.push({ pathname: '/person/[id]', params: { id: item.id } })}
                  />
                )}
              />
            </View>

            {/* Saved preview */}
            {savedListingIds.length > 0 ? (
              <View style={[styles.section, styles.padded]}>
                <SectionHeader title={uz.home.savedPreview} onSeeAll={() => router.push('/profile/saved')} />
                <Pressable
                  onPress={() => router.push('/profile/saved')}
                  accessibilityRole="button"
                  accessibilityLabel={uz.saved.title}
                  style={({ pressed }) => [
                    styles.savedRow,
                    { backgroundColor: themeColors.surface, borderColor: themeColors.divider },
                    { backgroundColor: themeColors.glass, borderColor: themeColors.border },
                    pressed ? { opacity: 0.7 } : null,
                  ]}
                >
                  <Ionicons name="bookmark" size={20} color={themeColors.primary} />
                  <AppText variant="bodyMedium" style={styles.savedText}>
                    {savedListingIds.length} {uz.saved.title.toLowerCase()}
                  </AppText>
                  <Ionicons name="chevron-forward" size={18} color={themeColors.textMuted} />
                </Pressable>
              </View>
            ) : null}
          </>
        ) : null}
        {loading && !data ? <LoadingState padded /> : null}
      </ScrollView>
      {listingMenu}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.xs,
  },
  headerText: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl },
  padded: { paddingHorizontal: screenPadding },
  quickGrid: {
    flexDirection: 'row',
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  quickWrap: { flex: 1 },
  quickItem: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xxs,
    minHeight: 84,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityBanner: {
    marginHorizontal: screenPadding,
    marginBottom: spacing.md,
    borderRadius: radius.lg,
  },
  communityCard: {
    borderRadius: radius.lg,
    minHeight: 124,
    padding: spacing.md,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  communityWatermark: { position: 'absolute', right: -14, bottom: -22 },
  communityTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  communityFlagChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  communityFlags: { fontSize: 14, lineHeight: 18 },
  communityBottom: { gap: 2, paddingRight: spacing.xxl },
  communityLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.75)',
  },
  communityTitle: { color: '#FFFFFF' },
  communityMeta: { color: 'rgba(255,255,255,0.82)' },
  section: { marginBottom: spacing.xl },
  stack: { gap: spacing.xs },
  carousel: { paddingHorizontal: screenPadding, gap: spacing.sm },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  savedText: { flex: 1 },
});
