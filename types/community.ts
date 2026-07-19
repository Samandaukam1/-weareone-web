import { CountryCode } from './geo';

export interface Community {
  id: string;
  name: string;
  description: string;
  originCountry: CountryCode;
  currentCountry: CountryCode;
  /** Set for city-level communities (e.g. "New York"). */
  city?: string;
  memberCount: number;
  verified: boolean;
  coverColor: string;
  /** Rough activity signal for the card indicator. */
  activityLevel: 'high' | 'medium' | 'low';
  rules: string[];
}

export type CommunityRole = 'member' | 'moderator' | 'admin';

export interface CommunityMember {
  userId: string;
  communityId: string;
  role: CommunityRole;
  joinedAt: string;
}

export type GroupVisibility = 'open' | 'request' | 'closed';

export interface Group {
  id: string;
  name: string;
  description: string;
  communityId: string;
  city?: string;
  category: string;
  coverColor: string;
  visibility: GroupVisibility;
  memberCount: number;
  rules: string[];
  adminIds: string[];
}

export interface GroupMember {
  userId: string;
  groupId: string;
  role: CommunityRole;
  joinedAt: string;
}

export interface Announcement {
  id: string;
  communityId: string;
  title: string;
  body: string;
  createdAt: string;
  important: boolean;
  authorId: string;
}

export interface CommunityEvent {
  id: string;
  communityId: string;
  title: string;
  description: string;
  city: string;
  venue: string;
  startsAt: string;
  attendeeCount: number;
  coverColor: string;
}
