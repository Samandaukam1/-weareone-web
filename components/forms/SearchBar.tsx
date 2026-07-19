import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, radius, typography } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  /** Render as a non-editable button (navigates to the search screen). */
  onPressAsButton?: () => void;
  /** Custom placeholder content for button mode (e.g. animated text). */
  placeholderNode?: React.ReactNode;
}

export function SearchBar({ value, onChangeText, placeholder, autoFocus, onPressAsButton, placeholderNode }: SearchBarProps) {
  const { colors } = useAppTheme();
  const themedWrap = { backgroundColor: colors.surfaceElevated, borderColor: colors.border };
  if (onPressAsButton) {
    return (
      <Pressable
        onPress={onPressAsButton}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
        style={({ pressed }) => [styles.wrap, themedWrap, pressed ? { opacity: 0.7 } : null]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <View style={styles.fakeInput}>
          {placeholderNode ?? <TextInputPlaceholder placeholder={placeholder} />}
        </View>
      </Pressable>
    );
  }

  return (
    <View style={[styles.wrap, themedWrap]}>
      <Ionicons name="search-outline" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={[styles.input, { color: colors.textPrimary }]}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Tozalash">
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

function TextInputPlaceholder({ placeholder }: { placeholder: string }) {
  const { colors } = useAppTheme();
  return (
    <TextInput
      editable={false}
      pointerEvents="none"
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      style={[styles.input, { color: colors.textPrimary }]}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  fakeInput: { flex: 1 },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing.xs,
  },
});
