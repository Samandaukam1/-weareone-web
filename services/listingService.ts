import { Listing, ListingDraft, ListingPrimaryCategory } from '@/types';
import { mockListings, getListing } from '@/data/mockListings';
import { simulateNetwork } from './delay';

export const listingService = {
  async getListings(primary?: ListingPrimaryCategory): Promise<Listing[]> {
    await simulateNetwork();
    const list = primary ? mockListings.filter((l) => l.primaryCategory === primary) : mockListings;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getListing(id: string): Promise<Listing | undefined> {
    await simulateNetwork(250);
    return getListing(id);
  },

  async getFeatured(): Promise<Listing[]> {
    await simulateNetwork(250);
    return mockListings.filter((l) => l.featured);
  },

  async getByAuthor(authorId: string): Promise<Listing[]> {
    await simulateNetwork(250);
    return mockListings.filter((l) => l.authorId === authorId);
  },

  async getRelated(listing: Listing): Promise<Listing[]> {
    await simulateNetwork(250);
    return mockListings
      .filter((l) => l.id !== listing.id && l.primaryCategory === listing.primaryCategory)
      .slice(0, 4);
  },

  async searchListings(query: string): Promise<Listing[]> {
    await simulateNetwork(250);
    const q = query.trim().toLowerCase();
    if (!q) return mockListings;
    return mockListings.filter(
      (l) => l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q),
    );
  },

  /** Submits a draft; the mock backend answers with "under review". */
  async submitListing(_draft: ListingDraft): Promise<{ ok: boolean; listingId: string }> {
    await simulateNetwork(900);
    return { ok: true, listingId: 'new-listing' };
  },
};
