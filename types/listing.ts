import { CountryCode } from './geo';

/** Top-level visual categories; everything else lives under "other". */
export type ListingPrimaryCategory = 'job' | 'housing' | 'vehicle' | 'other';

export interface ListingCategory {
  id: string;
  name: string;
  primary: ListingPrimaryCategory;
  /** Group label inside the "Boshqa" catalogue, e.g. "Ta'lim". */
  section?: string;
  icon: string;
}

export type ListingStatus =
  | 'draft'
  | 'payment-required'
  | 'under-review'
  | 'approved'
  | 'rejected'
  | 'published'
  | 'paused'
  | 'expired'
  | 'completed';

export type ListingContactMethod = 'chat' | 'phone' | 'telegram';

export interface Listing {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  primaryCategory: ListingPrimaryCategory;
  price: number | null;
  currency: 'USD' | 'EUR' | 'UZS';
  /** null price with this flag means "Kelishiladi". */
  negotiable: boolean;
  country: CountryCode;
  city: string;
  district?: string;
  authorId: string;
  status: ListingStatus;
  contactMethods: ListingContactMethod[];
  createdAt: string;
  viewCount: number;
  saveCount: number;
  featured: boolean;
  urgent: boolean;
  imageColors: string[];
}

export interface ListingDraft {
  categoryId?: string;
  primaryCategory?: ListingPrimaryCategory;
  title: string;
  description: string;
  price: string;
  currency: Listing['currency'];
  negotiable: boolean;
  city: string;
  contactMethods: ListingContactMethod[];
  imageCount: number;
}

export type PaymentState = 'idle' | 'processing' | 'success' | 'failed' | 'pending';

export interface PaymentSummary {
  purpose: 'membership' | 'listing';
  amountUsd: number;
  state: PaymentState;
}
