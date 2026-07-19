import React from 'react';
import { Stack } from 'expo-router';
import { useAppTheme } from '@/store/ThemeContext';

export default function PublicLayout() {
  const { colors } = useAppTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
