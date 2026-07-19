import { CountryCode } from './geo';

export type NotificationCategory =
  | 'community'
  | 'messages'
  | 'listings'
  | 'groups'
  | 'verification'
  | 'system';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  /** Expo Router path to open when tapped. */
  targetPath?: string;
}

export type ReportTargetType =
  | 'listing'
  | 'profile'
  | 'community'
  | 'group'
  | 'post'
  | 'message'
  | 'comment';

export type ReportReason =
  | 'spam'
  | 'fraud'
  | 'fake-info'
  | 'wrong-category'
  | 'harassment'
  | 'inappropriate'
  | 'dangerous'
  | 'discrimination'
  | 'privacy'
  | 'duplicate'
  | 'other';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
  createdAt: string;
}

export type HelpUrgency = 'urgent' | 'soon' | 'flexible';

export interface HelpRequest {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  city: string;
  country: CountryCode;
  urgency: HelpUrgency;
  communityOnly: boolean;
  authorId: string;
  createdAt: string;
  responderCount: number;
  status: 'open' | 'in-progress' | 'resolved' | 'expired';
}

export interface HelpRequestCategory {
  id: string;
  name: string;
  icon: string;
  /** Help-skill ids that make a user a suggested helper. */
  relatedSkillIds: string[];
}

export interface SearchFilter {
  country?: CountryCode;
  city?: string;
  category?: string;
  profession?: string;
  skill?: string;
  language?: string;
  verifiedOnly: boolean;
  availableNow: boolean;
}
