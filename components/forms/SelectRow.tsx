import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { spacing, minTouchTarget, radius } from '@/constants/theme';
import { iconColorFor } from '@/utils/color';
import { useAppTheme } from '@/store/ThemeContext';

interface SelectRowProps {
  label: string;
  /** Secondary line under the label. */
  description?: string;
  /** Current value shown on the right (for navigation rows). */
  value?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  /** Renders a switch instead of a chevron. */
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  /** Check mark for selection lists. */
  selected?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}

/** Settings/selector row: label + (value | chevron | switch | check). */
export function SelectRow({
  label,
  description,
  value,
  icon,
  onPress,
  switchValue,
  onSwitchChange,
  selected,
  destructive,
  disabled,
}: SelectRowProps) {
  const { colors } = useAppTheme();
  const isSwitch = onSwitchChange !== undefined;
  const content = (
    <>
      {icon ? (
        <View
          style={[
            styles.iconChip,
            { backgroundColor: destructive ? colors.error : iconColorFor(icon) },
          ]}
        >
          <Ionicons name={icon} size={16} color="#FFFFFF" />
        </View>
      ) : null}
      <View style={styles.textCol}>
        <AppText
          variant="bodyMedium"
          style={destructive ? { color: colors.error } : undefined}
          numberOfLines={2}
        >
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={2}>
            {description}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText variant="body" color="textSecondary" numberOfLines={1} style={styles.value}>
          {value}
        </AppText>
      ) : null}
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor="#FFFFFF"
          disabled={disabled}
        />
      ) : selected !== undefined ? (
        selected ? (
          <Ionicons name="checkmark" size={22} color={colors.primary} />
        ) : null
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      ) : null}
    </>
  );

  if (isSwitch || !onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      style={({ pressed }) => [
        styles.row,
        pressed ? { backgroundColor: colors.pressedOverlay } : null,
        disabled ? { opacity: 0.5 } : null,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: minTouchTarget + 8,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  iconChip: {
    width: 28,
    height: 28,
    borderRadius: radius.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1, gap: 2 },
  value: { maxWidth: 140 },
});
