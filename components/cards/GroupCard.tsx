import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { colors, spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Group } from '@/types';
import { formatCount, initials } from '@/utils/format';
import { useAppTheme } from '@/store/ThemeContext';

interface GroupCardProps {
  group: Group;
  onPress: () => void;
  /** Trailing element (join button) provided by the screen. */
  trailing?: React.ReactNode;
}

const VISIBILITY_LABEL: Record<Group['visibility'], string> = {
  open: uz.groups.visibilityOpen,
  request: uz.groups.visibilityRequest,
  closed: uz.groups.visibilityClosed,
};

export function GroupCard({ group, onPress, trailing }: GroupCardProps) {
  const { colors: themeColors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={group.name}
      style={({ pressed }) => [
        styles.row,
        shadows.card,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.badge, { backgroundColor: group.coverColor }]}>
        <AppText style={styles.badgeText}>{initials(group.name)}</AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {group.name}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {group.category} · {formatCount(group.memberCount)} {uz.common.members}
        </AppText>
        <View style={styles.metaRow}>
          <Ionicons
            name={group.visibility === 'open' ? 'lock-open-outline' : 'lock-closed-outline'}
            size={12}
            color={themeColors.textMuted}
          />
          <AppText variant="smallCaption" color="textMuted">
            {VISIBILITY_LABEL[group.visibility]}
            {group.city ? ` · ${group.city}` : ''}
          </AppText>
        </View>
      </View>
      {trailing ?? <StatusBadge label={VISIBILITY_LABEL[group.visibility]} tone="neutral" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  badge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  body: { flex: 1, gap: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
});
