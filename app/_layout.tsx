import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '@/store/SessionContext';
import { OnboardingProvider } from '@/store/OnboardingContext';
import { ProfileProvider } from '@/store/ProfileContext';
import { ContentProvider } from '@/store/ContentContext';
import { ToastProvider } from '@/components/feedback/Toast';
import { ThemeProvider, useAppTheme } from '@/store/ThemeContext';

function AppProviders() {
  const { colors, isDark } = useAppTheme();

  return (
    <SessionProvider>
      <OnboardingProvider>
        <ProfileProvider>
          <ContentProvider>
            <ToastProvider>
              <StatusBar style={isDark ? 'light' : 'dark'} />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.background },
                }}
              />
            </ToastProvider>
          </ContentProvider>
        </ProfileProvider>
      </OnboardingProvider>
    </SessionProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProviders />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
