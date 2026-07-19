import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UserProfile, SocialLink, HelpSkill, Availability } from '@/types';
import { currentUser } from '@/data/mockUsers';
import { loadJson, saveJson } from './storage';

interface ProfileState {
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  setSocialLinks: (links: SocialLink[]) => void;
  setHelpSkills: (skills: HelpSkill[]) => void;
  setAvailability: (availability: Availability) => void;
}

const ProfileContext = createContext<ProfileState | null>(null);

const KEY = 'profile';

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(currentUser);

  useEffect(() => {
    let cancelled = false;
    loadJson<UserProfile>(KEY).then((saved) => {
      if (!cancelled && saved) setProfile({ ...currentUser, ...saved });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      void saveJson(KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<ProfileState>(
    () => ({
      profile,
      updateProfile,
      setSocialLinks: (socialLinks) => updateProfile({ socialLinks }),
      setHelpSkills: (helpSkills) => updateProfile({ helpSkills }),
      setAvailability: (availability) => updateProfile({ availability }),
    }),
    [profile, updateProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
