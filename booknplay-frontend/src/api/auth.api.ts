import axiosClient from './axiosClient';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types';

export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const res = await axiosClient.post<AuthResponse>('/users/login', data);
  return res.data;
};

export const register = async (data: RegisterRequest): Promise<string> => {
  const res = await axiosClient.post<string>('/users/register', data);
  return res.data;
};
