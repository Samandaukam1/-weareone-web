import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { typography, TypographyVariant, AppColors } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: keyof AppColors;
  align?: TextStyle['textAlign'];
}

/** Themed text. All visible text in the app goes through this component. */
export function AppText({
  variant = 'body',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors } = useAppTheme();
  return (
    <Text
      {...rest}
      style={[typography[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
    >
      {children}
    </Text>
  );
}
