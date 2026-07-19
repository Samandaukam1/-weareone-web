import { Report, ReportReason, ReportTargetType } from '@/types';
import { makeId } from '@/utils/ids';
import { simulateNetwork } from './delay';

/** Reports submitted this session (mock moderation queue). */
const submittedReports: Report[] = [];

export const reportService = {
  async submitReport(
    targetType: ReportTargetType,
    targetId: string,
    reason: ReportReason,
    description?: string,
  ): Promise<{ ok: boolean }> {
    await simulateNetwork(600);
    submittedReports.push({
      id: makeId('r'),
      targetType,
      targetId,
      reason,
      description,
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  },

  async getMyReports(): Promise<Report[]> {
    await simulateNetwork(250);
    return [...submittedReports];
  },
};
