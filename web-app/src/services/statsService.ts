import { apiClient } from './apiClient';
import type { AdminStats } from '../types';

export const statsService = {
  async ping() {
    const { data } = await apiClient.get<{ status: string; message: string }>('/ping.php');
    return data;
  },

  async testDb() {
    const { data } = await apiClient.get<{ status: string; message: string }>('/test_db.php');
    return data;
  },

  async getPublicStats() {
    const { data } = await apiClient.get<{ status: string } & AdminStats>('/stats.php');
    return data;
  },

  async getAdminStats(adminUserId: number) {
    const { data } = await apiClient.post<{ status: string; message?: string } & Partial<AdminStats>>(
      '/admin_stats.php',
      {
        user_id: adminUserId,
        admin_user_id: adminUserId,
      }
    );
    return data;
  },
};
