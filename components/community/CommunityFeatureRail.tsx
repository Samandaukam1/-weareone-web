import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { radius, shadows, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { useAppTheme } from '@/store/ThemeContext';

export type CommunityFeatureKey = 'housing' | 'jobs' | 'study' | 'culture' | 'language' | 'verified';

interface CommunityFeatureRailProps {
  onSelect: (key: CommunityFeatureKey) => void;
}

const features = [
  { key: 'housing', icon: 'home-outline', ...uz.communities.features.housing },
  { key: 'jobs', icon: 'briefcase-outline', ...uz.communities.features.jobs },
  { key: 'study', icon: 'school-outline', ...uz.communities.features.study },
  { key: 'culture', icon: 'globe-outline', ...uz.communities.features.culture },
  { key: 'language', icon: 'language-outline', ...uz.communities.features.language },
  { key: 'verified', icon: 'shield-checkmark-outline', ...uz.communities.features.verified },
] satisfies ReadonlyArray<{
  key: CommunityFeatureKey;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}>;

/** Horizontal rail of community opportunity shortcuts — clean icon tiles. */
export function CommunityFeatureRail({ onSelect }: CommunityFeatureRailProps) {
  const { colors } = useAppTheme();
  return (
    <View accessibilityRole="summary">
      <FlatList
        horizontal
        data={features}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onSelect(item.key)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.body}`}
            style={({ pressed }) => [
              styles.card,
              shadows.card,
              { backgroundColor: colors.surface, borderColor: colors.divider },
              pressed ? styles.pressed : null,
            ]}
          >
            <View style={[styles.iconChip, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name={item.icon} size={20} color={colors.primary} />
            </View>
            <AppText variant="bodyMedium" numberOfLines={1}>
              {item.title}
            </AppText>
            <AppText variant="smallCaption" color="textSecondary" numberOfLines={2} style={styles.description}>
              {item.body}
            </AppText>
            <View style={styles.linkRow}>
              <AppText variant="smallCaption" style={{ color: colors.primary }}>
                {uz.common.seeAll}
              </AppText>
              <Ionicons name="arrow-forward" size={13} color={colors.primary} />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.xxs },
  card: {
    width: 156,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm,
    gap: spacing.xxs,
  },
  iconChip: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  description: { minHeight: 32 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, marginTop: spacing.xxs },
  pressed: { opacity: 0.8 },
});
