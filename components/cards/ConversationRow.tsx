import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { colors, spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface ConversationRowProps {
  title: string;
  subtitle: string;
  time: string;
  avatarColor: string;
  avatarUri?: string;
  unreadCount: number;
  muted: boolean;
  online?: boolean;
  verified?: boolean;
  onPress: () => void;
}

export function ConversationRow({
  title,
  subtitle,
  time,
  avatarColor,
  avatarUri,
  unreadCount,
  muted,
  online,
  verified,
  onPress,
}: ConversationRowProps) {
  const { colors: themeColors } = useAppTheme();
  const hasUnread = unreadCount > 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [styles.row, pressed ? { backgroundColor: themeColors.pressedOverlay } : null]}
    >
      <Avatar name={title} color={avatarColor} uri={avatarUri} size="md" online={online} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyMedium" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          {verified ? <Ionicons name="checkmark-circle" size={15} color={themeColors.verified} /> : null}
          {muted ? <Ionicons name="notifications-off-outline" size={14} color={themeColors.textMuted} /> : null}
        </View>
        <AppText
          variant="caption"
          color={hasUnread ? 'textPrimary' : 'textSecondary'}
          numberOfLines={1}
          style={hasUnread ? styles.unreadPreview : undefined}
        >
          {subtitle}
        </AppText>
      </View>
      <View style={styles.trailing}>
        <AppText variant="smallCaption" color={hasUnread ? 'primary' : 'textMuted'}>
          {time}
        </AppText>
        {hasUnread ? (
          <View style={[styles.unreadBadge, { backgroundColor: themeColors.primary }]}> 
            <AppText variant="smallCaption" style={styles.unreadText}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xxs,
  },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  title: { flexShrink: 1 },
  unreadPreview: { fontWeight: '600' },
  trailing: { alignItems: 'flex-end', gap: spacing.xxs },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: { color: '#FFFFFF' },
});
