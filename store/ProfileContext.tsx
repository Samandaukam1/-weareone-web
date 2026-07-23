import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Availability, HelpSkill, SocialLink, UserProfile } from '@/types';
import { currentUser } from '@/data/mockUsers';
import { supabase } from '@/services/supabase';
import { pickAvatarImage, uploadAvatar } from '@/services/avatarService';

interface ProfileState {
  profile: UserProfile;
  loading: boolean;
  updateProfile: (patch: Partial<UserProfile>) => void;
  setSocialLinks: (links: SocialLink[]) => void;
  setHelpSkills: (skills: HelpSkill[]) => void;
  setAvailability: (availability: Availability) => void;
  /** Pick an image and upload it as the avatar. Returns the URL, or null if the
   *  user cancels. Throws on permission/upload failure so the UI can react. */
  pickAndUploadAvatar: () => Promise<string | null>;
}

const ProfileContext = createContext<ProfileState | null>(null);

/** A single profiles row as returned by Supabase (snake_case columns). */
interface ProfileRow {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  avatar_color: string | null;
  cover_color: string | null;
  bio: string | null;
  profession: string | null;
  workplace: string | null;
  education: string | null;
  origin_country: string | null;
  current_country: string | null;
  current_city: string | null;
  languages: string[] | null;
  interests: string[] | null;
  help_skills: HelpSkill[] | null;
  social_links: SocialLink[] | null;
  availability: string | null;
  followers_count: number | null;
  following_count: number | null;
  created_at: string | null;
}

/** Overlay the real DB row onto the mock defaults so unmapped fields (badges,
 *  presence) stay populated while real fields reflect the database. */
function mapRow(row: ProfileRow, base: UserProfile): UserProfile {
  return {
    ...base,
    id: row.id,
    username: row.username ?? base.username,
    fullName: row.full_name || base.fullName,
    avatarUrl: row.avatar_url ?? undefined,
    avatarColor: row.avatar_color || base.avatarColor,
    coverColor: row.cover_color ?? undefined,
    bio: row.bio ?? undefined,
    profession: row.profession ?? undefined,
    workplace: row.workplace ?? undefined,
    education: row.education ?? undefined,
    originCountry: row.origin_country ?? '',
    currentCountry: row.current_country ?? '',
    currentCity: row.current_city ?? '',
    languages: Array.isArray(row.languages) ? row.languages : [],
    interests: Array.isArray(row.interests) ? row.interests : [],
    helpSkills: Array.isArray(row.help_skills) ? row.help_skills : [],
    socialLinks: Array.isArray(row.social_links) ? row.social_links : [],
    availability: (row.availability as Availability) || base.availability,
    followersCount: row.followers_count ?? 0,
    followingCount: row.following_count ?? 0,
    memberSince: row.created_at ?? base.memberSince,
  };
}

/** Translate a UserProfile patch into snake_case columns, only for keys present. */
function toRowPatch(patch: Partial<UserProfile>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (patch.username !== undefined) row.username = patch.username?.trim() || null;
  if (patch.fullName !== undefined) row.full_name = patch.fullName;
  if (patch.avatarUrl !== undefined) row.avatar_url = patch.avatarUrl || null;
  if (patch.avatarColor !== undefined) row.avatar_color = patch.avatarColor;
  if (patch.coverColor !== undefined) row.cover_color = patch.coverColor || null;
  if (patch.bio !== undefined) row.bio = patch.bio;
  if (patch.profession !== undefined) row.profession = patch.profession;
  if (patch.workplace !== undefined) row.workplace = patch.workplace;
  if (patch.education !== undefined) row.education = patch.education;
  if (patch.originCountry !== undefined) row.origin_country = patch.originCountry;
  if (patch.currentCountry !== undefined) row.current_country = patch.currentCountry;
  if (patch.currentCity !== undefined) row.current_city = patch.currentCity;
  if (patch.languages !== undefined) row.languages = patch.languages;
  if (patch.interests !== undefined) row.interests = patch.interests;
  if (patch.helpSkills !== undefined) row.help_skills = patch.helpSkills;
  if (patch.socialLinks !== undefined) row.social_links = patch.socialLinks;
  if (patch.availability !== undefined) row.availability = patch.availability;
  return row;
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(currentUser);
  const [loading, setLoading] = useState(true);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async (userId: string | null) => {
      userIdRef.current = userId;
      if (!userId) {
        if (active) {
          setProfile(currentUser);
          setLoading(false);
        }
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle<ProfileRow>();
      if (!active) return;
      setProfile(data ? mapRow(data, currentUser) : { ...currentUser, id: userId });
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => load(data.session?.user?.id ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void load(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    const userId = userIdRef.current;
    if (!userId) return;
    const rowPatch = toRowPatch(patch);
    if (Object.keys(rowPatch).length === 0) return;
    // upsert (not update) so the row self-creates if the auth trigger was skipped.
    void supabase
      .from('profiles')
      .upsert({ id: userId, ...rowPatch }, { onConflict: 'id' })
      .then(({ error }) => {
        if (error) console.warn('Profilni saqlashda xatolik:', error.message);
      });
  }, []);

  const pickAndUploadAvatar = useCallback(async () => {
    const asset = await pickAvatarImage();
    if (!asset) return null;
    const userId = userIdRef.current;
    if (!userId) {
      // Not signed in yet (e.g. email confirmation pending): show local preview.
      updateProfile({ avatarUrl: asset.uri });
      return asset.uri;
    }
    const url = await uploadAvatar(userId, asset);
    updateProfile({ avatarUrl: url });
    return url;
  }, [updateProfile]);

  const value = useMemo<ProfileState>(
    () => ({
      profile,
      loading,
      updateProfile,
      setSocialLinks: (socialLinks) => updateProfile({ socialLinks }),
      setHelpSkills: (helpSkills) => updateProfile({ helpSkills }),
      setAvailability: (availability) => updateProfile({ availability }),
      pickAndUploadAvatar,
    }),
    [profile, loading, updateProfile, pickAndUploadAvatar],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
