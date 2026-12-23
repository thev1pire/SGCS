import axiosClient from './axiosClient';
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserPermissions,
  Utilisateur,
} from '../types/cinema';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/auth/login', payload);
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/auth/register', payload);
    return response.data;
  },

  async logout(): Promise<void> {
    await axiosClient.post('/auth/logout');
  },

  async getCurrentUser(): Promise<Utilisateur> {
    const response = await axiosClient.get<Utilisateur>('/auth/me');
    return response.data;
  },

  async getPermissions(): Promise<UserPermissions> {
    const response = await axiosClient.get<UserPermissions>('/auth/permissions');
    return response.data;
  },
};
