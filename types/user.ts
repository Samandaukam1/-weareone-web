import { CountryCode } from './geo';

export type ContactVisibility =
  | 'everyone'
  | 'community'
  | 'verified'
  | 'on-request'
  | 'hidden';

export type SocialPlatform =
  | 'telegram'
  | 'instagram'
  | 'linkedin'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'whatsapp'
  | 'website'
  | 'email'
  | 'phone';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  value: string;
  visibility: ContactVisibility;
}

export type VerificationType =
  | 'email'
  | 'phone'
  | 'identity'
  | 'community'
  | 'professional'
  | 'business'
  | 'organization'
  | 'moderator'
  | 'official';

export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected';

export interface Verification {
  type: VerificationType;
  status: VerificationStatus;
}

export type Availability = 'available' | 'busy' | 'unavailable';

export type HelpSkillCategory =
  | 'professional'
  | 'daily'
  | 'health'
  | 'relocation'
  | 'community';

export interface HelpSkill {
  id: string;
  name: string;
  category: HelpSkillCategory;
  /** Optional short description the user adds for this skill. */
  description?: string;
  remote: boolean;
  inPerson: boolean;
  paid: boolean;
  /** True when the entry was typed by the user instead of picked. */
  custom?: boolean;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  avatarColor: string;
  avatarUrl?: string;
  originCountry: CountryCode;
  currentCountry: CountryCode;
  currentCity: string;
  verifications: Verification[];
  memberSince: string;
  lastActiveAt: string;
  online: boolean;
}

export interface UserProfile extends User {
  coverColor?: string;
  bio?: string;
  profession?: string;
  workplace?: string;
  education?: string;
  languages: string[];
  interests: string[];
  helpSkills: HelpSkill[];
  availability: Availability;
  socialLinks: SocialLink[];
  followersCount: number;
  followingCount: number;
}
