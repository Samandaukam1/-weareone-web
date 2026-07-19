import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { SelectRow } from '@/components/forms/SelectRow';
import { useToast } from '@/components/feedback/Toast';
import { spacing, radius, screenPadding, shadows, AppColors } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { countryFlag, countryName } from '@/data/countries';
import { formatCount, formatMonthYear, initials } from '@/utils/format';
import { useProfile } from '@/store/ProfileContext';
import { useAppTheme } from '@/store/ThemeContext';
import { withAlpha } from '@/utils/color';

/** Own profile always wears the logo gradient — brand identity, never changes. */
const PROFILE_GRADIENT = ['#087DFF', '#7225FF'] as const;
const ACCENT = PROFILE_GRADIENT[1];
const PHOTO_SIZE = 132;

function HeroCircle({
  icon,
  onPress,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [heroStyles.circle, pressed ? { opacity: 0.75 } : null]}
    >
      <Ionicons name={icon} size={20} color="#FFFFFF" />
    </Pressable>
  );
}

export default function ProfileTabScreen() {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { showToast } = useToast();
  const [photoFailed, setPhotoFailed] = useState(false);

  const available = profile.availability === 'available';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.giant }}
      >
        {/* ===== HERO ===== */}
        <LinearGradient
          colors={[...PROFILE_GRADIENT]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={[heroStyles.hero, { paddingTop: insets.top + spacing.xs }]}
        >
          <View style={heroStyles.topBar}>
            <AppText variant="cardTitle" style={heroStyles.topTitle}>
              {uz.tabs.profile}
            </AppText>
            <View style={heroStyles.topRight}>
              <HeroCircle
                icon="share-social-outline"
                label={uz.common.share}
                onPress={() => showToast(uz.actions.sharedToast, 'info')}
              />
              <HeroCircle
                icon="settings-outline"
                label={uz.profile.settings}
                onPress={() => router.push('/profile/settings')}
              />
            </View>
          </View>

          {/* Photo */}
          <View style={heroStyles.photoWrap}>
            <View style={heroStyles.photo}>
              <AppText style={heroStyles.photoInitials} accessibilityElementsHidden>
                {initials(profile.fullName)}
              </AppText>
              {profile.avatarUrl && !photoFailed ? (
                <Image
                  source={{ uri: profile.avatarUrl }}
                  onError={() => setPhotoFailed(true)}
                  accessible
                  accessibilityLabel={profile.fullName}
                  style={heroStyles.photoImage}
                />
              ) : null}
            </View>
            {profile.online ? <View style={heroStyles.onlineDot} /> : null}
          </View>

          {/* Name + edit action */}
          <View style={heroStyles.nameRow}>
            <View style={heroStyles.nameCol}>
              <View style={heroStyles.nameLine}>
                <AppText variant="title" style={heroStyles.name} numberOfLines={2}>
                  {profile.fullName}
                </AppText>
                {profile.verifications.some((v) => v.status === 'verified') ? (
                  <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                ) : null}
              </View>
              <AppText variant="body" style={heroStyles.subtitle} numberOfLines={1}>
                @{profile.username}
                {profile.profession ? ` · ${profile.profession}` : ''}
              </AppText>
              <AppText variant="caption" style={heroStyles.subtle} numberOfLines={1}>
                {countryFlag(profile.originCountry)} {countryName(profile.originCountry)} →{' '}
                {countryFlag(profile.currentCountry)} {profile.currentCity}
              </AppText>
              {available ? (
                <View style={heroStyles.availableChip}>
                  <View style={heroStyles.availableDot} />
                  <AppText variant="label" style={heroStyles.availableText}>
                    {uz.profile.availabilityAvailable}
                  </AppText>
                </View>
              ) : null}
            </View>
            <HeroCircle
              icon="create-outline"
              label={uz.profile.editProfile}
              onPress={() => router.push('/profile/edit')}
            />
          </View>
        </LinearGradient>

        {/* ===== STATS ===== */}
        <View style={[styles.statsBand, { backgroundColor: withAlpha(ACCENT, 0.08) }]}>
          {[
            {
              icon: 'people-outline' as const,
              value: formatCount(profile.followersCount),
              label: uz.profile.followers,
            },
            {
              icon: 'person-add-outline' as const,
              value: formatCount(profile.followingCount),
              label: uz.profile.following,
            },
            {
              icon: 'time-outline' as const,
              value: formatMonthYear(profile.memberSince),
              label: uz.profile.memberSince,
            },
          ].map((stat) => (
            <View key={stat.icon} style={styles.stat}>
              <View style={[styles.statIcon, { backgroundColor: colors.surface }]}>
                <Ionicons name={stat.icon} size={18} color={ACCENT} />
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
          <Button
            label={uz.profile.editProfile}
            onPress={() => router.push('/profile/edit')}
            variant="secondary"
            icon="create-outline"
            fullWidth
            style={styles.editButton}
          />

          {/* About */}
          {profile.bio ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.about}
              </AppText>
              <AppText variant="body" color="textSecondary">
                {profile.bio}
              </AppText>
              {profile.workplace ? (
                <AppText variant="caption" color="textMuted" style={styles.workplaceLine}>
                  {profile.workplace}
                </AppText>
              ) : null}
            </View>
          ) : null}

          {/* Help skills */}
          <View style={styles.section}>
            <AppText variant="sectionTitle" style={styles.sectionTitle}>
              {uz.profile.canHelpWith}
            </AppText>
            {profile.helpSkills.length > 0 ? (
              <View style={styles.chips}>
                {profile.helpSkills.map((skill) => (
                  <Chip key={skill.id} label={skill.name} />
                ))}
              </View>
            ) : (
              <AppText variant="body" color="textMuted">
                {uz.profile.noHelpSkills}
              </AppText>
            )}
          </View>

          {/* Languages */}
          {profile.languages.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="sectionTitle" style={styles.sectionTitle}>
                {uz.profile.languages}
              </AppText>
              <AppText variant="body" color="textSecondary">
                {profile.languages.join(', ')}
              </AppText>
            </View>
          ) : null}

          {/* Menu */}
          <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
            <SelectRow
              label={uz.profile.helpSkillsEdit}
              icon="hand-left-outline"
              onPress={() => router.push('/profile/help-skills')}
            />
            <SelectRow
              label={uz.profile.socialLinksEdit}
              icon="link-outline"
              onPress={() => router.push('/profile/social-links')}
              value={`${profile.socialLinks.length}`}
            />
            <SelectRow
              label={uz.profile.verification}
              icon="shield-checkmark-outline"
              onPress={() => router.push('/profile/verification')}
            />
            <SelectRow
              label={uz.profile.savedItems}
              icon="bookmark-outline"
              onPress={() => router.push('/profile/saved')}
            />
            <SelectRow
              label={uz.profile.settings}
              icon="settings-outline"
              onPress={() => router.push('/profile/settings')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** Hero styles are theme-independent: white content on the logo gradient. */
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
  topTitle: { color: '#FFFFFF' },
  topRight: { flexDirection: 'row', gap: spacing.xs },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoWrap: { alignSelf: 'center', marginTop: spacing.md, marginBottom: spacing.md },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.65)',
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: { ...StyleSheet.absoluteFillObject, borderRadius: PHOTO_SIZE / 2 },
  photoInitials: { fontSize: 40, fontWeight: '600', color: '#FFFFFF' },
  onlineDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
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
    editButton: { marginTop: spacing.md },
    section: { marginTop: spacing.lg },
    sectionTitle: { marginBottom: spacing.sm },
    workplaceLine: { marginTop: spacing.xs },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    menuCard: {
      marginTop: spacing.xl,
      borderRadius: radius.lg,
      borderWidth: 1,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      ...shadows.card,
    },
  });
