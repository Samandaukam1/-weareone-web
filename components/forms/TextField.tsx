import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/common/AppText';
import { spacing, radius, typography } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  /** Password mode with a visibility toggle. */
  secure?: boolean;
  multilineHeight?: number;
}

/** Themed input with label, error message and password toggle. */
export function TextField({
  label,
  error,
  secure = false,
  multiline,
  multilineHeight = 120,
  ...inputProps
}: TextFieldProps) {
  const { colors } = useAppTheme();
  const [hidden, setHidden] = useState(secure);
  const [focused, setFocused] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" color="textSecondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputRow,
          { borderColor, backgroundColor: colors.surfaceElevated },
          multiline ? { height: multilineHeight, alignItems: 'flex-start' } : null,
        ]}
      >
        <TextInput
          {...inputProps}
          multiline={multiline}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.textPrimary }, multiline ? styles.inputMultiline : null]}
          accessibilityLabel={label ?? inputProps.placeholder}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Parolni ko‘rsatish' : 'Parolni yashirish'}
            style={styles.eye}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText
          variant="caption"
          style={[styles.error, { color: colors.error }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { marginBottom: spacing.xxs },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing.xs,
  },
  inputMultiline: { textAlignVertical: 'top', height: '100%' },
  eye: { padding: spacing.xxs },
  error: { marginTop: spacing.xxs },
});
