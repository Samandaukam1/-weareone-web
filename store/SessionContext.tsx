import type { Session } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/services/supabase';

interface SessionState {
  /** True once the initial Supabase session has been read — gates redirects. */
  hydrated: boolean;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  /** False while the onboarding flag is being (re)fetched for a new session. */
  onboardingResolved: boolean;
  session: Session | null;
  userId: string | null;
  /** Kept for screen compatibility; the auth listener does the real work. */
  signIn: () => void;
  /** New sign-ups have not onboarded yet. */
  signUp: () => void;
  /** Persist onboarding completion to the profile row. */
  completeOnboarding: () => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

async function fetchOnboarded(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('onboarding_completed')
    .eq('id', userId)
    .maybeSingle();
  if (error) return false;
  return data?.onboarding_completed ?? false;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [onboardingResolved, setOnboardingResolved] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    const applySession = async (next: Session | null, done?: () => void) => {
      if (!mounted.current) return;
      setSession(next);
      if (next?.user) {
        setOnboardingResolved(false);
        const onboarded = await fetchOnboarded(next.user.id);
        if (!mounted.current) return;
        setHasOnboarded(onboarded);
        setOnboardingResolved(true);
      } else {
        setHasOnboarded(false);
        setOnboardingResolved(true);
      }
      done?.();
    };

    supabase.auth.getSession().then(({ data }) => {
      void applySession(data.session, () => {
        if (mounted.current) setHydrated(true);
      });
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      void applySession(next);
    });

    return () => {
      mounted.current = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasOnboarded(true);
    const userId = session?.user?.id;
    if (!userId) return;
    // upsert so onboarding still persists even if the profile row is missing.
    await supabase
      .from('profiles')
      .upsert({ id: userId, onboarding_completed: true }, { onConflict: 'id' });
  }, [session]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    if (mounted.current) {
      setSession(null);
      setHasOnboarded(false);
      setOnboardingResolved(true);
    }
  }, []);

  const value = useMemo<SessionState>(
    () => ({
      hydrated,
      isAuthenticated: !!session,
      hasOnboarded,
      onboardingResolved,
      session,
      userId: session?.user?.id ?? null,
      signIn: () => {},
      signUp: () => {
        setHasOnboarded(false);
        setOnboardingResolved(true);
      },
      completeOnboarding,
      signOut,
    }),
    [hydrated, session, hasOnboarded, onboardingResolved, completeOnboarding, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
