import axiosClient from './axiosClient';
import type { AuthResponse, LoginPayload, Utilisateur } from '../types/cinema';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/auth/login', payload);
    return response.data;
  },

  async getCurrentUser(): Promise<Utilisateur> {
    const response = await axiosClient.get<Utilisateur>('/auth/me');
    return response.data;
  },
};
