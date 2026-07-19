import { Community, Group, Announcement, CommunityEvent } from '@/types';
import { mockCommunities, mockAnnouncements, mockEvents, getCommunity } from '@/data/mockCommunities';
import { mockGroups, getGroup } from '@/data/mockGroups';
import { simulateNetwork } from './delay';

export const communityService = {
  async getCommunities(): Promise<Community[]> {
    await simulateNetwork();
    return mockCommunities;
  },

  async getCommunity(id: string): Promise<Community | undefined> {
    await simulateNetwork(250);
    return getCommunity(id);
  },

  /**
   * Onboarding recommendation: main community for origin+residence pair,
   * plus the city community when one exists.
   */
  async getRecommended(
    originCountry: string,
    currentCountry: string,
    city: string,
  ): Promise<{ main?: Community; local?: Community; groups: Group[] }> {
    await simulateNetwork(400);
    const main = mockCommunities.find(
      (c) => c.originCountry === originCountry && c.currentCountry === currentCountry && !c.city,
    );
    const local = mockCommunities.find(
      (c) =>
        c.originCountry === originCountry &&
        c.currentCountry === currentCountry &&
        c.city?.toLowerCase() === city.toLowerCase(),
    );
    const communityIds = [main?.id, local?.id].filter(Boolean) as string[];
    const groups = mockGroups.filter((g) => communityIds.includes(g.communityId)).slice(0, 6);
    return { main, local, groups };
  },

  async getAnnouncements(communityId?: string): Promise<Announcement[]> {
    await simulateNetwork(250);
    const list = communityId
      ? mockAnnouncements.filter((a) => a.communityId === communityId)
      : mockAnnouncements;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getEvents(communityId?: string): Promise<CommunityEvent[]> {
    await simulateNetwork(250);
    const list = communityId ? mockEvents.filter((e) => e.communityId === communityId) : mockEvents;
    return [...list].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  },

  async getGroups(communityId?: string): Promise<Group[]> {
    await simulateNetwork();
    return communityId ? mockGroups.filter((g) => g.communityId === communityId) : mockGroups;
  },

  async getGroup(id: string): Promise<Group | undefined> {
    await simulateNetwork(250);
    return getGroup(id);
  },
};
