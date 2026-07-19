import { HelpRequest } from '@/types';
import { mockHelpRequests, getHelpRequest } from '@/data/mockHelpRequests';
import { simulateNetwork } from './delay';
import { makeId } from '@/utils/ids';

const submittedHelpRequests: HelpRequest[] = [];

export interface HelpRequestInput {
  categoryId: string;
  title: string;
  description: string;
  city: string;
  urgency: HelpRequest['urgency'];
  communityOnly: boolean;
}

export const helpService = {
  async getHelpRequests(): Promise<HelpRequest[]> {
    await simulateNetwork();
    return [...submittedHelpRequests, ...mockHelpRequests].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  },

  async getHelpRequest(id: string): Promise<HelpRequest | undefined> {
    await simulateNetwork(250);
    return submittedHelpRequests.find((request) => request.id === id) ?? getHelpRequest(id);
  },

  async submitHelpRequest(input: HelpRequestInput): Promise<{ ok: boolean; requestId: string }> {
    await simulateNetwork(700);
    const requestId = makeId('help');
    submittedHelpRequests.push({
      id: requestId,
      ...input,
      country: 'US',
      authorId: 'me',
      createdAt: new Date().toISOString(),
      responderCount: 0,
      status: 'open',
    });
    return { ok: true, requestId };
  },

  async respond(_requestId: string): Promise<{ ok: boolean }> {
    await simulateNetwork(500);
    return { ok: true };
  },
};
