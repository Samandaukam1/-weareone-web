import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { AppColors, darkColors, lightColors } from '@/constants/colors';
import { gradients as darkGradients } from '@/constants/theme';
import { loadJson, saveJson } from './storage';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const lightGradients = {
  ...darkGradients,
  background: ['#F8FAFF', '#EEF2FF', '#F5F7FC'] as const,
} as const;

interface ThemeState {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  colors: AppColors;
  gradients: typeof darkGradients | typeof lightGradients;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);
const STORAGE_KEY = 'theme-preference';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  // The app always opens in light mode; dark is an explicit, persisted choice.
  const [preference, setPreferenceState] = useState<ThemePreference>('light');

  useEffect(() => {
    let active = true;
    loadJson<ThemePreference>(STORAGE_KEY).then((saved) => {
      if (active && (saved === 'system' || saved === 'light' || saved === 'dark')) {
        setPreferenceState(saved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void saveJson(STORAGE_KEY, next);
  }, []);

  const resolvedTheme: ResolvedTheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const isDark = resolvedTheme === 'dark';

  const value = useMemo<ThemeState>(
    () => ({
      preference,
      resolvedTheme,
      isDark,
      colors: isDark ? darkColors : lightColors,
      gradients: isDark ? darkGradients : lightGradients,
      setPreference,
    }),
    [isDark, preference, resolvedTheme, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeState {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useAppTheme must be used inside ThemeProvider');
  return value;
}
