import { apiClient } from './apiClient';
import type { NotificationItem } from '../types';

export const notificationService = {
  async getUserNotifications() {
    const { data } = await apiClient.get<{
      status?: string;
      success?: boolean;
      message?: string;
      notifications?: NotificationItem[];
    }>('/user_get_notifications.php');
    return data;
  },

  async addNotification(payload: {
    admin_user_id: number;
    title: string;
    message: string;
    audience: string;
    event_date: string;
    event_time: string;
  }) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      notification?: NotificationItem;
    }>('/admin_add_notification.php', payload);
    return data;
  },

  async deleteNotification(adminUserId: number, notificationId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      deleted_notification_id?: number;
    }>('/admin_delete_notification.php', {
      admin_user_id: adminUserId,
      notification_id: notificationId,
    });
    return data;
  },
};
