import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJson, saveJson } from './storage';

interface SessionState {
  /** True once persisted state has been read — gates the initial redirect. */
  hydrated: boolean;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  signIn: () => void;
  signUp: () => void;
  completeOnboarding: () => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionState | null>(null);

const KEY = 'session';

interface PersistedSession {
  isAuthenticated: boolean;
  hasOnboarded: boolean;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [hasOnboarded, setOnboarded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadJson<PersistedSession>(KEY).then((saved) => {
      if (cancelled) return;
      if (saved) {
        setAuthenticated(saved.isAuthenticated);
        setOnboarded(saved.hasOnboarded);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((auth: boolean, onboarded: boolean) => {
    setAuthenticated(auth);
    setOnboarded(onboarded);
    void saveJson(KEY, { isAuthenticated: auth, hasOnboarded: onboarded });
  }, []);

  const value = useMemo<SessionState>(
    () => ({
      hydrated,
      isAuthenticated,
      hasOnboarded,
      signIn: () => persist(true, true),
      signUp: () => persist(true, false),
      completeOnboarding: () => persist(true, true),
      signOut: () => persist(false, false),
    }),
    [hydrated, isAuthenticated, hasOnboarded, persist],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
