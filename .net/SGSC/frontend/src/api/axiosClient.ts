import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiHealthResponse } from '../types/cinema';

export const AUTH_TOKEN_KEY = 'sgsc_access_token';
export const AUTH_USER_KEY = 'sgsc_auth_user';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Intercepteur requête : injection automatique du jeton JWT Bearer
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

// Intercepteur réponse : gestion centralisée des sessions expirées (HTTP 401)
axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      window.dispatchEvent(new CustomEvent('sgsc:unauthorized'));
    }
    return Promise.reject(error);
  },
);

/**
 * Vérifie l'état de santé de l'API ASP.NET Core (GET /api/health)
 */
export async function checkApiHealth(): Promise<ApiHealthResponse> {
  const response = await axiosClient.get<ApiHealthResponse>('/health');
  return response.data;
}

export default axiosClient;
