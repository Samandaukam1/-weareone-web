import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { colors, spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { CommunityEvent } from '@/types';
import { useAppTheme } from '@/store/ThemeContext';

interface EventCardProps {
  event: CommunityEvent;
  onPress?: () => void;
}

export function EventCard({ event, onPress }: EventCardProps) {
  const { colors: themeColors } = useAppTheme();
  const d = new Date(event.startsAt);
  const months = ['YAN', 'FEV', 'MAR', 'APR', 'MAY', 'IYN', 'IYL', 'AVG', 'SEN', 'OKT', 'NOY', 'DEK'];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={event.title}
      style={({ pressed }) => [
        styles.row,
        shadows.card,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.dateBlock, { backgroundColor: event.coverColor }]}>
        <AppText style={styles.dateDay}>{d.getDate()}</AppText>
        <AppText style={styles.dateMonth}>{months[d.getMonth()]}</AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {event.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {event.venue} · {event.city}
        </AppText>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={13} color={themeColors.textMuted} />
          <AppText variant="smallCaption" color="textMuted">
            {event.attendeeCount} {uz.events.attendees}
          </AppText>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={themeColors.textMuted} />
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
  dateBlock: {
    width: 52,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', lineHeight: 24 },
  dateMonth: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '600' },
  body: { flex: 1, gap: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
});
