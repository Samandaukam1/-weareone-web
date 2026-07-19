import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/common/AppText';
import { radius, shadows, spacing, minTouchTarget } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { Community } from '@/types';
import { countryFlag } from '@/data/countries';
import { formatCount } from '@/utils/format';
import { darken } from '@/utils/color';

interface CommunityCardProps {
  community: Community;
  joined: boolean;
  onPress: () => void;
  onToggleJoin: () => void;
}

/**
 * Editorial card: one color family per community, small identity chip at the
 * top-left, title at the bottom-left, large faded watermark icon at the
 * bottom-right. Text is intentionally minimal — details live on the detail
 * screen.
 */
export function CommunityCard({ community, joined, onPress, onToggleJoin }: CommunityCardProps) {
  const base = community.coverColor;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={community.name}
      style={({ pressed }) => [styles.wrap, shadows.card, pressed ? { opacity: 0.92 } : null]}
    >
      <LinearGradient
        colors={[base, darken(base, 0.38)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Faded oversized icon, cropped at the bottom-right corner */}
        <Ionicons name="people" size={124} color="rgba(255,255,255,0.14)" style={styles.watermark} />

        <View style={styles.topRow}>
          <View style={styles.flagChip}>
            <AppText style={styles.flags} accessibilityElementsHidden>
              {countryFlag(community.originCountry)} {countryFlag(community.currentCountry)}
            </AppText>
          </View>
          <Pressable
            onPress={onToggleJoin}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={joined ? uz.communities.joined : uz.communities.join}
            accessibilityState={{ selected: joined }}
            style={({ pressed }) => [
              styles.joinPill,
              joined ? styles.joinedPill : null,
              pressed ? { opacity: 0.8 } : null,
            ]}
          >
            {joined ? <Ionicons name="checkmark" size={14} color={base} /> : null}
            <AppText variant="label" style={joined ? { color: base } : styles.joinText}>
              {joined ? uz.communities.joined : uz.communities.join}
            </AppText>
          </Pressable>
        </View>

        <View style={styles.bottom}>
          <View style={styles.titleRow}>
            <AppText variant="sectionTitle" style={styles.title} numberOfLines={2}>
              {community.name}
            </AppText>
            {community.verified ? (
              <Ionicons
                name="checkmark-circle"
                size={17}
                color="rgba(255,255,255,0.95)"
                accessibilityLabel={uz.common.verified}
              />
            ) : null}
          </View>
          <AppText variant="caption" style={styles.meta} numberOfLines={1}>
            {formatCount(community.memberCount)} {uz.common.members}
            {community.city ? ` · ${community.city}` : ''}
          </AppText>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.lg },
  card: {
    borderRadius: radius.lg,
    minHeight: 150,
    padding: spacing.md,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  watermark: {
    position: 'absolute',
    right: -18,
    bottom: -26,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  flagChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  flags: { fontSize: 14, lineHeight: 18 },
  joinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    minHeight: minTouchTarget - 12,
    justifyContent: 'center',
  },
  joinedPill: { backgroundColor: '#FFFFFF' },
  joinText: { color: '#FFFFFF' },
  bottom: { gap: 2, paddingRight: spacing.xxl },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  title: { color: '#FFFFFF', flexShrink: 1 },
  meta: { color: 'rgba(255,255,255,0.82)' },
});
