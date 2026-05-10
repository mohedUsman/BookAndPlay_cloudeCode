import axiosClient from './axiosClient';
import type { NotificationResponse } from '../types';

export const getMyNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<NotificationResponse[]>('/notifications/me');
  return res.data;
};

export const getOwnerNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<NotificationResponse[]>('/notifications/owner');
  return res.data;
};

export const getAllNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<NotificationResponse[]>('/notifications');
  return res.data;
};
