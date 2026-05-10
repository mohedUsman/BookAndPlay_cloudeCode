import axiosClient from './axiosClient';
import type { BookingRequestDto, BookingResponseDto, Page, SlotDto } from '../types';

export const createBooking = async (data: BookingRequestDto): Promise<BookingResponseDto> => {
  const res = await axiosClient.post<BookingResponseDto>('/bookings', data);
  return res.data;
};

export const getBookingById = async (id: number): Promise<BookingResponseDto> => {
  const res = await axiosClient.get<BookingResponseDto>(`/bookings/${id}`);
  return res.data;
};

export const getMyBookings = async (userId: number): Promise<BookingResponseDto[]> => {
  const res = await axiosClient.get<BookingResponseDto[]>(`/bookings/user/${userId}`);
  return res.data;
};

export const getAllBookings = async (page = 0, size = 50): Promise<BookingResponseDto[]> => {
  const res = await axiosClient.get<Page<BookingResponseDto>>('/bookings', { params: { page, size } });
  return res.data.content;
};

export const cancelBooking = async (id: number): Promise<BookingResponseDto> => {
  const res = await axiosClient.post<BookingResponseDto>(`/bookings/${id}/cancel`);
  return res.data;
};

export const createSlots = async (data: Omit<SlotDto, 'id' | 'booked'>): Promise<SlotDto[]> => {
  const res = await axiosClient.post<SlotDto[]>('/bookings/slots', data);
  return res.data;
};

export const getSlotsByTurf = async (turfId: number, date: string): Promise<SlotDto[]> => {
  const res = await axiosClient.get<SlotDto[]>('/bookings/slots', { params: { turfId, date } });
  return res.data;
};
