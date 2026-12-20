import { apiClient } from './apiClient';
import type { FeedbackItem, NotificationItem } from '../types';

export const feedbackService = {
  async addFeedback(payload: {
    user_id: number;
    category?: string;
    auction_id?: number;
    rating: number;
    comment: string;
  }) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      feedback?: FeedbackItem;
      notification?: NotificationItem;
    }>('/user_add_feedback.php', payload);
    return data;
  },

  async getAdminFeedback(adminUserId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      feedback?: FeedbackItem[];
    }>('/admin_get_feedback.php', {
      admin_user_id: adminUserId,
    });
    return data;
  },

  async markFeedbackReviewed(adminUserId: number, feedbackId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      feedback?: FeedbackItem;
    }>('/admin_mark_feedback_reviewed.php', {
      admin_user_id: adminUserId,
      feedback_id: feedbackId,
    });
    return data;
  },

  async deleteFeedback(adminUserId: number, feedbackId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      deleted_feedback_id?: number;
    }>('/admin_delete_feedback.php', {
      admin_user_id: adminUserId,
      feedback_id: feedbackId,
    });
    return data;
  },
};
