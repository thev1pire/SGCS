import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const AUTH_TOKEN_KEY = 'sgsc_access_token';
export const AUTH_REFRESH_TOKEN_KEY = 'sgsc_refresh_token';
export const AUTH_USER_KEY = 'sgsc_auth_user';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      window.dispatchEvent(new CustomEvent('sgsc:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export default axiosClient;
