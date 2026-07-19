import React from 'react';
import { View } from 'react-native';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/store/ThemeContext';

interface DividerProps {
  /** Vertical margin around the line. */
  gap?: keyof typeof spacing;
  inset?: number;
}

export function Divider({ gap, inset = 0 }: DividerProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={{
        height: StyleSheetHairline,
        backgroundColor: colors.divider,
        marginVertical: gap ? spacing[gap] : 0,
        marginLeft: inset,
      }}
    />
  );
}

const StyleSheetHairline = 1;
