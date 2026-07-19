import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { colors, spacing, radius } from '@/constants/theme';
import { AppNotification, NotificationCategory } from '@/types';
import { relativeDay } from '@/utils/format';
import { withAlpha } from '@/utils/color';
import { useAppTheme } from '@/store/ThemeContext';

const CATEGORY_ICONS: Record<NotificationCategory, keyof typeof Ionicons.glyphMap> = {
  community: 'people-outline',
  messages: 'chatbubble-outline',
  listings: 'pricetag-outline',
  groups: 'people-circle-outline',
  verification: 'shield-checkmark-outline',
  system: 'information-circle-outline',
};

/** Logo-family color per notification category. */
const CATEGORY_COLORS: Record<NotificationCategory, string> = {
  community: '#12845F',
  messages: '#087DFF',
  listings: '#FF6900',
  groups: '#7225FF',
  verification: '#21C5F6',
  system: '#C2255C',
};

interface NotificationRowProps {
  notification: AppNotification;
  read: boolean;
  onPress: () => void;
}

export function NotificationRow({ notification, read, onPress }: NotificationRowProps) {
  const { colors: themeColors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${notification.title}. ${notification.body}`}
      style={({ pressed }) => [
        styles.row,
        !read ? { backgroundColor: themeColors.primaryLight } : null,
        pressed ? { opacity: 0.8 } : null,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: withAlpha(CATEGORY_COLORS[notification.category], 0.14) },
        ]}
      >
        <Ionicons
          name={CATEGORY_ICONS[notification.category]}
          size={18}
          color={CATEGORY_COLORS[notification.category]}
        />
      </View>
      <View style={styles.body}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {notification.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={2}>
          {notification.body}
        </AppText>
        <AppText variant="smallCaption" color="textMuted">
          {relativeDay(notification.createdAt)}
        </AppText>
      </View>
      {!read ? <View style={[styles.dot, { backgroundColor: themeColors.primary }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    alignItems: 'flex-start',
  },
  unread: { backgroundColor: colors.primaryLight },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radius.circle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: spacing.xs,
  },
});
