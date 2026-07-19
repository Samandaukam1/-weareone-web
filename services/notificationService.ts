import { AppNotification } from '@/types';
import { mockNotifications } from '@/data/mockNotifications';
import { simulateNetwork } from './delay';

export const notificationService = {
  async getNotifications(): Promise<AppNotification[]> {
    await simulateNetwork();
    return [...mockNotifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};
