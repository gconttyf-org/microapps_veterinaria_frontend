import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { emitUnauthorized } from '@/lib/authEvents';
import { authStorage } from '@/lib/storage';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authStorage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const requestUrl = error.config?.url ?? '';
    const isLoginRequest = requestUrl.includes('/login');

    if (error.response?.status === 401 && !isLoginRequest) {
      authStorage.clearSession();
      emitUnauthorized();
    }

    return Promise.reject(error);
  }
);
