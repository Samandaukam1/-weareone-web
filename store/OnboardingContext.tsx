import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { HelpSkill } from '@/types';
import { loadJson, saveJson, removeKey } from './storage';

export interface OnboardingDraft {
  originCountry?: string;
  currentCountry?: string;
  currentCity?: string;
  languages: string[];
  profession?: string;
  helpSkills: HelpSkill[];
  interests: string[];
  avatarColor?: string;
  avatarUrl?: string;
  joinedCommunityIds: string[];
  joinedGroupIds: string[];
}

const EMPTY_DRAFT: OnboardingDraft = {
  languages: [],
  helpSkills: [],
  interests: [],
  joinedCommunityIds: [],
  joinedGroupIds: [],
};

interface OnboardingState {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
  reset: () => void;
}

const OnboardingContext = createContext<OnboardingState | null>(null);

const KEY = 'onboarding-draft';

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(EMPTY_DRAFT);

  useEffect(() => {
    let cancelled = false;
    loadJson<OnboardingDraft>(KEY).then((saved) => {
      if (!cancelled && saved) setDraft({ ...EMPTY_DRAFT, ...saved });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((patch: Partial<OnboardingDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      void saveJson(KEY, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    void removeKey(KEY);
  }, []);

  const value = useMemo(() => ({ draft, update, reset }), [draft, update, reset]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingState {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
