import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/store/SessionContext';
import { OnboardingProvider } from '@/store/OnboardingContext';
import { ProfileProvider } from '@/store/ProfileContext';
import { ContentProvider } from '@/store/ContentContext';
import { ToastProvider } from '@/components/feedback/Toast';
import { ThemeProvider, useAppTheme } from '@/store/ThemeContext';

/**
 * Global auth guard. Redirects based on the Supabase session and the profile's
 * onboarding flag, keeping deep links, sign-out and session expiry consistent.
 * The root index route handles the very first splash + redirect itself.
 */
function useProtectedRoute() {
  const { hydrated, isAuthenticated, hasOnboarded, onboardingResolved } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    // Don't make onboarding-based decisions until the flag is known for the
    // current session (prevents a flash right after sign in).
    if (isAuthenticated && !onboardingResolved) return;

    const group = segments[0];
    if (!group) return; // root index ("/") owns the initial redirect

    const inPublic = group === '(public)';
    const inOnboarding = group === '(onboarding)';

    if (!isAuthenticated) {
      if (!inPublic) router.replace('/(public)/welcome');
      return;
    }

    if (inPublic) {
      router.replace(hasOnboarded ? '/(tabs)' : '/(onboarding)/origin-country');
      return;
    }

    if (!hasOnboarded && !inOnboarding) {
      router.replace('/(onboarding)/origin-country');
    }
  }, [hydrated, isAuthenticated, hasOnboarded, onboardingResolved, segments, router]);
}

function RootNavigator() {
  const { colors, isDark } = useAppTheme();
  useProtectedRoute();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}

function AppProviders() {
  return (
    <SessionProvider>
      <OnboardingProvider>
        <ProfileProvider>
          <ContentProvider>
            <ToastProvider>
              <RootNavigator />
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
