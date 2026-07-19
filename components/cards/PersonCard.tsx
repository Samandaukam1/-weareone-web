import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { colors, spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { UserProfile } from '@/types';
import { countryFlag } from '@/data/countries';
import { useAppTheme } from '@/store/ThemeContext';

interface PersonCardProps {
  person: UserProfile;
  onPress: () => void;
  /** 'card' for carousels, 'row' for lists. */
  variant?: 'card' | 'row';
}

export function PersonCard({ person, onPress, variant = 'row' }: PersonCardProps) {
  const { colors: themeColors } = useAppTheme();
  const flags = `${countryFlag(person.originCountry)} ${countryFlag(person.currentCountry)}`;
  const available = person.availability === 'available' && person.helpSkills.length > 0;

  if (variant === 'card') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={person.fullName}
        style={({ pressed }) => [
          styles.card,
          shadows.card,
          { backgroundColor: themeColors.glass, borderColor: themeColors.border },
          pressed ? styles.pressed : null,
        ]}
      >
        <Avatar name={person.fullName} color={person.avatarColor} uri={person.avatarUrl} size="lg" online={person.online} />
        <View style={styles.cardName}>
          <AppText variant="cardTitle" numberOfLines={1} style={styles.nameText}>
            {person.fullName}
          </AppText>
          <VerifiedBadge verifications={person.verifications} />
        </View>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {person.profession ?? ''}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {flags} {person.currentCity}
        </AppText>
        {available ? <StatusBadge label={uz.people.availableNow} tone="success" /> : null}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={person.fullName}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <Avatar name={person.fullName} color={person.avatarColor} uri={person.avatarUrl} size="md" online={person.online} />
      <View style={styles.rowBody}>
        <View style={styles.rowName}>
          <AppText variant="bodyMedium" numberOfLines={1} style={styles.nameText}>
            {person.fullName}
          </AppText>
          <VerifiedBadge verifications={person.verifications} size={15} />
        </View>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {[person.profession, person.currentCity].filter(Boolean).join(' · ')} {flags}
        </AppText>
        {person.helpSkills.length > 0 ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {person.helpSkills.map((s) => s.name).slice(0, 3).join(', ')}
          </AppText>
        ) : null}
      </View>
      {available ? (
        <View
          style={[styles.availableDot, { backgroundColor: themeColors.online }]}
          accessibilityLabel={uz.people.availableNow}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 168,
    backgroundColor: colors.glass,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'flex-start',
    gap: spacing.xxs,
  },
  cardName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.xs,
    maxWidth: '100%',
  },
  nameText: { flexShrink: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  rowBody: { flex: 1, gap: 2 },
  rowName: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  availableDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.online,
  },
  pressed: { opacity: 0.75 },
});
