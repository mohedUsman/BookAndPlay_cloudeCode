import axiosClient from './axiosClient';
import type { NotificationResponse, Page } from '../types';

const PAGE_SIZE = 50;

export const getMyNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<Page<NotificationResponse>>('/notifications/me', { params: { size: PAGE_SIZE } });
  return res.data.content;
};

export const getOwnerNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<Page<NotificationResponse>>('/notifications/owner', { params: { size: PAGE_SIZE } });
  return res.data.content;
};

export const getAllNotifications = async (): Promise<NotificationResponse[]> => {
  const res = await axiosClient.get<Page<NotificationResponse>>('/notifications', { params: { size: PAGE_SIZE } });
  return res.data.content;
};

export const getUnreadCount = async (): Promise<number> => {
  const res = await axiosClient.get<{ unread: number }>('/notifications/me/unread-count');
  return res.data.unread;
};

export const markNotificationRead = async (id: number): Promise<NotificationResponse> => {
  const res = await axiosClient.patch<NotificationResponse>(`/notifications/${id}/read`);
  return res.data;
};
