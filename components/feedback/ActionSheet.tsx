import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { SheetModal } from './SheetModal';
import { spacing, radius, minTouchTarget } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

export interface SheetAction {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  destructive?: boolean;
  onPress: () => void;
}

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  actions: SheetAction[];
}

/** Reusable action menu (three-dot / long-press) rendered as a bottom sheet. */
export function ActionSheet({ visible, onClose, title, actions }: ActionSheetProps) {
  const { colors } = useAppTheme();
  return (
    <SheetModal visible={visible} onClose={onClose} title={title}>
      {actions.map((action) => (
        <Pressable
          key={action.key}
          onPress={() => {
            onClose();
            // Let the sheet dismiss before the action navigates or opens another sheet.
            setTimeout(action.onPress, 260);
          }}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          style={({ pressed }) => [styles.row, pressed ? { backgroundColor: colors.pressedOverlay } : null]}
        >
          <Ionicons
            name={action.icon}
            size={22}
            color={action.destructive ? colors.error : colors.textSecondary}
          />
          <AppText variant="bodyMedium" style={action.destructive ? { color: colors.error } : undefined}>
            {action.label}
          </AppText>
        </Pressable>
      ))}
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchTarget + 6,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
});
