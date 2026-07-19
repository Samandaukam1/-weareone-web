import React, { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/buttons/Button';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { ListingCard } from '@/components/cards/ListingCard';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ActionSheet } from '@/components/feedback/ActionSheet';
import { ReportSheet } from '@/components/feedback/ReportSheet';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/Toast';
import { useListingMenu } from '@/components/menus/useListingMenu';
import { spacing, radius, screenPadding, shadows, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';
import { uz } from '@/constants/strings';
import { peopleService } from '@/services/peopleService';
import { listingService } from '@/services/listingService';
import { messagingService } from '@/services/messagingService';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useContent } from '@/store/ContentContext';
import { countryFlag, countryName } from '@/data/countries';
import { formatCount, formatMonthYear, initials } from '@/utils/format';
import { SocialPlatform } from '@/types';
import { darken, withAlpha, platformColorFor } from '@/utils/color';

const PLATFORM_ICONS: Record<SocialPlatform, keyof typeof Ionicons.glyphMap> = {
  telegram: 'paper-plane-outline',
  instagram: 'logo-instagram',
  linkedin: 'logo-linkedin',
  facebook: 'logo-facebook',
  tiktok: 'logo-tiktok',
  youtube: 'logo-youtube',
  whatsapp: 'logo-whatsapp',
  website: 'globe-outline',
  email: 'mail-outline',
  phone: 'call-outline',
};

const PHOTO_SIZE = 148;

/** Translucent circular action button used on the hero gradient. */
function HeroCircle({
  icon,
  onPress,
  label,
  active = false,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  active?: boolean;
  accent?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        heroStyles.circle,
        active ? heroStyles.circleActive : null,
        pressed ? { opacity: 0.75 } : null,
      ]}
    >
      <Ionicons name={icon} size={20} color={active ? (accent ?? '#087DFF') : '#FFFFFF'} />
    </Pressable>
  );
}

export default function PersonDetailScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { followedUserIds, toggleFollowed, contactRequestedUserIds, requestContact } = useContent();
  const { showToast } = useToast();
  const { openMenu, element: listingMenu } = useListingMenu();
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [blockVisible, setBlockVisible] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const loader = useCallback(async () => {
    const [person, listings] = await Promise.all([
      peopleService.getPerson(id ?? ''),
      listingService.getByAuthor(id ?? ''),
    ]);
    return { person, listings };
  }, [id]);
  const { data, loading, error, reload } = useAsyncData(loader);
  const { savedListingIds, toggleSaved } = useContent();

  if (loading) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <LoadingState />
      </Screen>
    );
  }
  if (error || !data?.person) {
    return (
      <Screen padded={false}>
        <ScreenHeader />
        <ErrorState onRetry={reload} />
      </Screen>
    );
  }

  const person = data.person;
  const accent = person.avatarColor;
  const following = followedUserIds.includes(person.id);
  const contactRequested = contactRequestedUserIds.includes(person.id);
  const available = person.availability === 'available' && person.helpSkills.length > 0;

  const openChat = async () => {
    setOpeningChat(true);
    const conversation = await messagingService.openConversationWith(person.id);
    setOpeningChat(false);
    router.push({ pathname: '/chat/[id]', params: { id: conversation.id } });
  };

  const onRequestContact = () => {
    if (contactRequested) return;
    requestContact(person.id);
    showToast(uz.profile.contactRequested);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 96 + insets.bottom }}
      >
        {/* ===== HERO ===== */}
        <LinearGradient
          colors={[accent, darken(accent, 0.45)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={[heroStyles.hero, { paddingTop: insets.top + spacing.xs }]}
        >
          <View style={heroStyles.topBar}>
            <HeroCircle
              icon="arrow-back"
              label={uz.common.back}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            />
            <View style={heroStyles.topRight}>
              <HeroCircle
                icon={following ? 'heart' : 'heart-outline'}
                label={following ? uz.profile.followingState : uz.profile.follow}
                onPress={() => toggleFollowed(person.id)}
                active={following}
                accent="#FF3FA4"
              />
              <HeroCircle icon="ellipsis-horizontal" label="Menyu" onPress={() => setMenuVisible(true)} />
            </View>
          </View>

          {/* Photo */}
          <View style={heroStyles.photoWrap}>
            <View style={[heroStyles.photo, { backgroundColor: darken(accent, 0.2) }]}>
              <AppText style={heroStyles.photoInitials} accessibilityElementsHidden>
                {initials(person.fullName)}
              </AppText>
              {person.avatarUrl && !photoFailed ? (
                <Image
                  source={{ uri: person.avatarUrl }}
                  onError={() => setPhotoFailed(true)}
                  accessible
                  accessibilityLabel={person.fullName}
                  style={heroStyles.photoImage}
                />
              ) : null}
            </View>
            {person.online ? <View style={heroStyles.onlineDot} /> : null}
          </View>

          {/* Name + quick actions */}
          <View style={heroStyles.nameRow}>
            <View style={heroStyles.nameCol}>
              <View style={heroStyles.nameLine}>
                <AppText variant="title" style={heroStyles.name} numberOfLines={2}>
                  {person.fullName}
                </AppText>
                {person.verifications.some((v) => v.status === 'verified') ? (
                  <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                ) : null}
              </View>
              <AppText variant="body" style={heroStyles.subtitle} numberOfLines={1}>
                {person.profession ?? ''}
                {person.workplace ? ` · ${person.workplace}` : ''}
              </AppText>
              <AppText variant="caption" style={heroStyles.subtle} numberOfLines={1}>
                {countryFlag(person.originCountry)} {countryName(person.originCountry)} →{' '}
                {countryFlag(person.currentCountry)} {person.currentCity}
              </AppText>
              {available ? (
                <View style={heroStyles.availableChip}>
                  <View style={heroStyles.availableDot} />
                  <AppText variant="label" style={heroStyles.availableText}>
                    {uz.people.availableNow}
                  </AppText>
                </View>
              ) : null}
            </View>
            <View style={heroStyles.actionCol}>
              <HeroCircle icon="chatbubble-outline" label={uz.profile.message} onPress={openChat} />
              <HeroCircle
                icon={contactRequested ? 'checkmark' : 'call-outline'}
                label={uz.profile.requestContact}
                onPress={onRequestContact}
                active={contactRequested}
                accent={accent}
              />
              <HeroCircle
                icon="share-social-outline"
                label={uz.common.share}
                onPress={() => showToast(uz.actions.sharedToast, 'info')}
              />
            </View>
          </View>
        </LinearGradient>

        {/* ===== STATS ===== */}
        <View style={[styles.statsBand, { backgroundColor: withAlpha(accent, 0.08) }]}>
          {[
            {
              icon: 'time-outline' as const,
              value: formatMonthYear(person.memberSince),
              label: uz.profile.memberSince,
            },
            {
              icon: 'people-outline' as const,
              value: formatCount(person.followersCount),
              label: uz.profile.followers,
            },
            {
              icon: 'hand-left-outline' as const,
              value: `${person.helpSkills.length}`,
              label: uz.profile.canHelpWith,
            },
          ].map((stat) => (
            <View key={stat.icon} style={styles.stat}>
              <View style={[styles.statIcon, { backgroundColor: colors.surface }]}>
                <Ionicons name={stat.icon} size={18} color={accent} />
              </View>
              <View style={styles.statText}>
                <AppText variant="bodyMedium" numberOfLines={1}>
                  {stat.value}
                </AppText>
                <AppText variant="smallCaption" color="textSecondary" numberOfLines={1}>
                  {stat.label}
                </AppText>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.padded}>
          {/* About */}
          {person.bio ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.about}
              </AppText>
              <AppText variant="body" color="textSecondary">
                {person.bio}
              </AppText>
            </View>
          ) : null}

          {/* Help skills */}
          <View style={styles.section}>
            <AppText variant="sectionTitle" style={styles.sectionTitle}>
              {uz.profile.canHelpWith}
            </AppText>
            {person.helpSkills.length > 0 ? (
              person.helpSkills.map((skill) => (
                <View key={skill.id} style={styles.skillRow}>
                  <View style={styles.skillMain}>
                    <AppText variant="bodyMedium">{skill.name}</AppText>
                    {skill.description ? (
                      <AppText variant="caption" color="textSecondary">
                        {skill.description}
                      </AppText>
                    ) : null}
                  </View>
                  <View style={styles.skillTags}>
                    {skill.remote ? <StatusBadge label={uz.profile.remoteHelp} tone="info" /> : null}
                    {skill.paid ? (
                      <StatusBadge label={uz.profile.paidHelp} tone="premium" />
                    ) : (
                      <StatusBadge label={uz.profile.freeHelp} tone="success" />
                    )}
                  </View>
                </View>
              ))
            ) : (
              <AppText variant="body" color="textMuted">
                {uz.profile.noHelpSkills}
              </AppText>
            )}
          </View>

          {/* Experience */}
          {person.education || person.workplace ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.experience}
              </AppText>
              {person.workplace ? (
                <View style={styles.expRow}>
                  <Ionicons name="briefcase-outline" size={18} color={accent} />
                  <AppText variant="body" color="textSecondary">
                    {person.workplace}
                  </AppText>
                </View>
              ) : null}
              {person.education ? (
                <View style={styles.expRow}>
                  <Ionicons name="school-outline" size={18} color={accent} />
                  <AppText variant="body" color="textSecondary" style={styles.expText}>
                    {person.education}
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Languages */}
          {person.languages.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.languages}
              </AppText>
              <View style={styles.chips}>
                {person.languages.map((lang) => (
                  <Chip key={lang} label={lang} />
                ))}
              </View>
            </View>
          ) : null}

          {/* Social links */}
          <View style={styles.section}>
            <AppText variant="sectionTitle" style={styles.sectionTitle}>
              {uz.profile.socialLinks}
            </AppText>
            {person.socialLinks.length > 0 ? (
              person.socialLinks.map((link) => {
                const restricted = link.visibility === 'on-request' || link.visibility === 'hidden';
                return (
                  <View key={link.id} style={styles.socialRow}>
                    <Ionicons
                      name={PLATFORM_ICONS[link.platform]}
                      size={20}
                      color={platformColorFor(link.platform)}
                    />
                    <AppText variant="body" style={styles.socialValue} numberOfLines={1}>
                      {restricted ? '••••••' : link.value}
                    </AppText>
                    <AppText variant="smallCaption" color="textMuted">
                      {uz.profile.visibility[link.visibility]}
                    </AppText>
                  </View>
                );
              })
            ) : (
              <AppText variant="body" color="textMuted">
                {uz.profile.noSocialLinks}
              </AppText>
            )}
          </View>

          {/* Listings */}
          {data.listings.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.myListings}
              </AppText>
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
          ) : null}
        </View>
      </ScrollView>

      {/* ===== FIXED CTA ===== */}
      <View
        style={[
          styles.ctaBar,
          {
            paddingBottom: Math.max(insets.bottom, spacing.sm),
            backgroundColor: colors.background,
            borderTopColor: colors.divider,
          },
        ]}
      >
        <Button
          label={uz.profile.message}
          onPress={openChat}
          loading={openingChat}
          icon="chatbubble-outline"
          fullWidth
        />
      </View>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title={person.fullName}
        actions={[
          {
            key: 'share',
            label: uz.common.share,
            icon: 'share-outline',
            onPress: () => showToast(uz.actions.sharedToast, 'info'),
          },
          {
            key: 'report',
            label: uz.common.report,
            icon: 'flag-outline',
            destructive: true,
            onPress: () => setReportVisible(true),
          },
          {
            key: 'block',
            label: uz.common.block,
            icon: 'remove-circle-outline',
            destructive: true,
            onPress: () => setBlockVisible(true),
          },
        ]}
      />
      <ReportSheet
        visible={reportVisible}
        onClose={() => setReportVisible(false)}
        targetType="profile"
        targetId={person.id}
      />
      <ConfirmDialog
        visible={blockVisible}
        title={uz.messages.blockConfirmTitle}
        body={uz.messages.blockConfirmBody}
        confirmLabel={uz.common.block}
        destructive
        onConfirm={() => {
          setBlockVisible(false);
          showToast(uz.messages.blockedToast, 'info');
        }}
        onCancel={() => setBlockVisible(false)}
      />
      {listingMenu}
    </View>
  );
}

/** Hero styles are theme-independent: white content on the accent gradient. */
const heroStyles = StyleSheet.create({
  hero: {
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingHorizontal: screenPadding,
    paddingBottom: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRight: { flexDirection: 'row', gap: spacing.xs },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: { backgroundColor: '#FFFFFF' },
  photoWrap: { alignSelf: 'center', marginTop: spacing.md, marginBottom: spacing.md },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: { ...StyleSheet.absoluteFillObject, borderRadius: PHOTO_SIZE / 2 },
  photoInitials: { fontSize: 44, fontWeight: '600', color: '#FFFFFF' },
  onlineDot: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#32D7A0',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  nameCol: { flex: 1, gap: 3 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  name: { color: '#FFFFFF', flexShrink: 1 },
  subtitle: { color: 'rgba(255,255,255,0.9)' },
  subtle: { color: 'rgba(255,255,255,0.75)' },
  availableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: spacing.xxs,
  },
  availableDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#32D7A0' },
  availableText: { color: '#FFFFFF' },
  actionCol: { flexDirection: 'row', gap: spacing.xs },
});

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    statsBand: {
      flexDirection: 'row',
      marginHorizontal: screenPadding,
      marginTop: spacing.md,
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: spacing.xs,
    },
    stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    statIcon: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statText: { flex: 1 },
    padded: { paddingHorizontal: screenPadding },
    section: { marginTop: spacing.lg },
    sectionTitle: { marginBottom: spacing.sm },
    skillRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingVertical: spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    skillMain: { flex: 1, gap: 2 },
    skillTags: { flexDirection: 'row', gap: spacing.xxs },
    expRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
    expText: { flexShrink: 1 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    socialRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    socialValue: { flex: 1 },
    listingStack: { gap: spacing.sm },
    ctaBar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: screenPadding,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      ...shadows.bottomSheet,
    },
  });
