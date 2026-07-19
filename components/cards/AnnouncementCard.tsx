import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/common/AppText';
import { spacing, radius, shadows } from '@/constants/theme';
import { Announcement } from '@/types';
import { relativeDay } from '@/utils/format';
import { useAppTheme } from '@/store/ThemeContext';

/** Logo gradient marks important announcements — same language as the quick actions. */
const IMPORTANT_GRADIENT = ['#087DFF', '#7225FF'] as const;

interface AnnouncementCardProps {
  announcement: Announcement;
  onPress?: () => void;
}

export function AnnouncementCard({ announcement, onPress }: AnnouncementCardProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={announcement.title}
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        { backgroundColor: colors.surface, borderColor: colors.divider },
        pressed ? { opacity: 0.85 } : null,
      ]}
    >
      <View style={styles.titleRow}>
        {announcement.important ? (
          <LinearGradient
            colors={[...IMPORTANT_GRADIENT]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconChip}
          >
            <Ionicons name="megaphone" size={15} color="#FFFFFF" />
          </LinearGradient>
        ) : (
          <View style={[styles.iconChip, { backgroundColor: colors.surfaceElevated }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
          </View>
        )}
        <AppText variant="bodyMedium" numberOfLines={2} style={styles.title}>
          {announcement.title}
        </AppText>
      </View>
      <AppText variant="caption" color="textSecondary" numberOfLines={3}>
        {announcement.body}
      </AppText>
      <AppText variant="smallCaption" color="textMuted">
        {relativeDay(announcement.createdAt)}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  title: { flex: 1 },
});
