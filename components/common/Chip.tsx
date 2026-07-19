import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { spacing, radius } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Show a remove (×) affordance instead of a check. */
  removable?: boolean;
  disabled?: boolean;
}

/** Selectable chip used for skills, interests, languages, and filters. */
export function Chip({ label, selected = false, onPress, removable = false, disabled }: ChipProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.primaryLight, borderColor: colors.brandPurple, borderWidth: 1 }
          : { backgroundColor: colors.glass, borderColor: colors.border, borderWidth: 1 },
        pressed ? { opacity: 0.8 } : null,
        disabled ? { opacity: 0.5 } : null,
      ]}
    >
      <AppText
        variant="bodyMedium"
        style={{ color: selected ? colors.primaryPressed : colors.textPrimary }}
        numberOfLines={1}
      >
        {label}
      </AppText>
      {selected && !removable ? (
        <Ionicons name="checkmark" size={16} color={colors.primaryPressed} />
      ) : null}
      {removable ? <Ionicons name="close" size={16} color={colors.textSecondary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    minHeight: 40,
  },
});
