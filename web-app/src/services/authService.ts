import { apiClient } from './apiClient';
import type { User } from '../types';

export const authService = {
  async login(email: string, password: string) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      user?: User;
    }>('/user_login.php', { email, password });
    return data;
  },

  async register(name: string, email: string, password: string) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      user?: User;
    }>('/register_user.php', { name, email, password });
    return data;
  },

  async forgotPassword(email: string, new_password: string) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
    }>('/forgot_password.php', { email, new_password });
    return data;
  },
};
