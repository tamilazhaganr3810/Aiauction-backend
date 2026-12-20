import { apiClient } from './apiClient';
import type { User } from '../types';

export const userService = {
  async getUserProfile(userId: number) {
    const { data } = await apiClient.get<{
      status: string;
      message?: string;
      user?: User;
    }>('/get_user_profile.php', {
      params: { user_id: userId },
    });
    return data;
  },

  async updateUserProfile(userId: number, name: string, email: string) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      user?: User;
    }>('/update_user_profile.php', {
      user_id: userId,
      name,
      email,
    });
    return data;
  },

  async updateUserProfileImage(userId: number, file: File) {
    const fd = new FormData();
    fd.append('user_id', String(userId));
    fd.append('profile_image', file, file.name || `profile_${userId}.jpg`);
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      image_url?: string;
      user?: User;
    }>('/update_user_profile_image.php', fd);
    return data;
  },

  async getAdminUsers(adminUserId: number, search = '') {
    const { data } = await apiClient.get<{
      status: string;
      message?: string;
      users?: User[];
    }>('/admin_get_users.php', {
      params: {
        admin_user_id: adminUserId,
        search: search || undefined,
        limit: 200,
        offset: 0,
      },
    });
    return data;
  },

  async deleteUser(adminUserId: number, userId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
    }>('/admin_delete_user.php', {
      admin_user_id: adminUserId,
      user_id: userId,
    });
    return data;
  },

  async getAdminUserInterestAnalytics(adminUserId: number, userId: number) {
    const { data } = await apiClient.get<{
      status: string;
      message?: string;
      analytics?: {
        total_views?: number;
        total_searches?: number;
        most_viewed_category?: string;
        last_viewed_at?: string;
        category_counts?: Record<string, number>;
        top_auctions?: Array<{
          auction_id: number;
          auction_title: string;
          category: string;
          view_count: number;
          last_viewed_at?: string;
        }>;
      };
    }>('/admin_user_interest_analytics.php', {
      params: {
        admin_user_id: adminUserId,
        user_id: userId,
      },
    });
    return data;
  },
};
