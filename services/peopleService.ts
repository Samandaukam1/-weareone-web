import { UserProfile } from '@/types';
import { mockUsers, getUser } from '@/data/mockUsers';
import { simulateNetwork } from './delay';

export const peopleService = {
  async getPeople(): Promise<UserProfile[]> {
    await simulateNetwork();
    return mockUsers;
  },

  async getPerson(id: string): Promise<UserProfile | undefined> {
    await simulateNetwork(250);
    return getUser(id);
  },

  async searchPeople(query: string): Promise<UserProfile[]> {
    await simulateNetwork(250);
    const q = query.trim().toLowerCase();
    if (!q) return mockUsers;
    return mockUsers.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        (u.profession ?? '').toLowerCase().includes(q) ||
        u.currentCity.toLowerCase().includes(q) ||
        u.helpSkills.some((s) => s.name.toLowerCase().includes(q)),
    );
  },

  /** Users whose help skills intersect the given skill ids. */
  async getHelpers(skillIds: string[]): Promise<UserProfile[]> {
    await simulateNetwork(250);
    if (skillIds.length === 0) {
      return mockUsers.filter((u) => u.availability === 'available' && u.helpSkills.length > 0);
    }
    return mockUsers.filter((u) => u.helpSkills.some((s) => skillIds.includes(s.id)));
  },
};
