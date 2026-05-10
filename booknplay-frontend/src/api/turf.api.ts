import axiosClient from './axiosClient';
import type { TurfRequestDto, TurfResponseDto } from '../types';

export const getAllTurfs = async (): Promise<TurfResponseDto[]> => {
  const res = await axiosClient.get<TurfResponseDto[]>('/turfs');
  return res.data;
};

export const getTurfById = async (id: number): Promise<TurfResponseDto> => {
  const res = await axiosClient.get<TurfResponseDto>(`/turfs/${id}`);
  return res.data;
};

export const getMyTurfs = async (): Promise<TurfResponseDto[]> => {
  const res = await axiosClient.get<TurfResponseDto[]>('/turfs/me');
  return res.data;
};

export const createTurf = async (data: TurfRequestDto): Promise<TurfResponseDto> => {
  const res = await axiosClient.post<TurfResponseDto>('/turfs', data);
  return res.data;
};

export const updateTurf = async (id: number, data: TurfRequestDto): Promise<TurfResponseDto> => {
  const res = await axiosClient.put<TurfResponseDto>(`/turfs/${id}`, data);
  return res.data;
};

export const deleteTurf = async (id: number): Promise<void> => {
  await axiosClient.delete(`/turfs/${id}`);
};
