import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, minTouchTarget } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  /** Rendered label content (text or rich text with links). */
  children?: React.ReactNode;
  accessibilityLabel: string;
}

export function Checkbox({ checked, onToggle, children, accessibilityLabel }: CheckboxProps) {
  const { colors: themeColors } = useAppTheme();
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.row, pressed ? { opacity: 0.8 } : null]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: checked ? themeColors.primary : themeColors.background,
            borderColor: checked ? themeColors.primary : themeColors.border,
          },
        ]}
      >
        {checked ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
      </View>
      {children ? <View style={styles.label}>{children}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    minHeight: minTouchTarget,
    paddingVertical: spacing.xxs,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.sm - 2,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: { flex: 1 },
});
