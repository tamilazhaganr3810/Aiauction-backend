import axios, { type AxiosError } from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/Aiuction/api';
export const BACKEND_ROOT_URL = import.meta.env.VITE_BACKEND_ROOT_URL || '/Aiuction';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

apiClient.interceptors.response.use(
  (response) => {
    const data = response.data as { status?: string; message?: string } | undefined;
    if (
      data?.status === 'error' &&
      data.message &&
      /unauthorized|admin user not found|user is not admin/i.test(data.message)
    ) {
      unauthorizedHandler?.();
    }
    return response;
  },
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      unauthorizedHandler?.();
    }
    const serverMsg = error.response?.data?.message;
    const message = serverMsg || error.message || 'Network request failed';
    return Promise.reject(new Error(message));
  }
);
