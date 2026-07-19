import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { colors, spacing, radius, shadows } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { HelpRequest } from '@/types';
import { getHelpRequestCategory } from '@/data/helpRequestCategories';
import { relativeDay } from '@/utils/format';
import { iconColorFor } from '@/utils/color';
import { useAppTheme } from '@/store/ThemeContext';

interface HelpRequestCardProps {
  request: HelpRequest;
  onPress: () => void;
}

const URGENCY_LABEL: Record<HelpRequest['urgency'], string> = {
  urgent: uz.help.urgencyUrgent,
  soon: uz.help.urgencySoon,
  flexible: uz.help.urgencyFlexible,
};

export function HelpRequestCard({ request, onPress }: HelpRequestCardProps) {
  const { colors: themeColors } = useAppTheme();
  const category = getHelpRequestCategory(request.categoryId);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={request.title}
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        { backgroundColor: themeColors.glass, borderColor: themeColors.border },
        pressed ? { opacity: 0.85 } : null,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.categoryRow}>
          <Ionicons
            name={(category?.icon ?? 'help-circle-outline') as keyof typeof Ionicons.glyphMap}
            size={16}
            color={iconColorFor(category?.icon ?? 'help')}
          />
          <AppText variant="label" style={{ color: themeColors.primary }}>
            {category?.name ?? uz.common.other}
          </AppText>
        </View>
        <StatusBadge
          label={URGENCY_LABEL[request.urgency]}
          tone={request.urgency === 'urgent' ? 'error' : request.urgency === 'soon' ? 'warning' : 'neutral'}
        />
      </View>
      <AppText variant="bodyMedium" numberOfLines={2}>
        {request.title}
      </AppText>
      <View style={styles.metaRow}>
        <AppText variant="caption" color="textMuted" numberOfLines={1} style={styles.meta}>
          {request.city} · {relativeDay(request.createdAt)}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {request.responderCount} {uz.help.responders}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, flexShrink: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  meta: { flex: 1 },
});
