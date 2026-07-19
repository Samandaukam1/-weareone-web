import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';

interface SectionHeaderProps {
  title: string;
  onSeeAll?: () => void;
  seeAllLabel?: string;
}

export function SectionHeader({ title, onSeeAll, seeAllLabel }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <AppText variant="sectionTitle" style={styles.title} numberOfLines={1}>
        {title}
      </AppText>
      {onSeeAll ? (
        <Pressable
          onPress={onSeeAll}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${title}: ${seeAllLabel ?? uz.common.seeAll}`}
        >
          {({ pressed }) => (
            <AppText variant="bodyMedium" style={{ color: pressed ? colors.primaryPressed : colors.primary }}>
              {seeAllLabel ?? uz.common.seeAll}
            </AppText>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  title: { flex: 1 },
});
