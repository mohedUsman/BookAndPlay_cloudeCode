import axiosClient from './axiosClient';
import type { PaymentRequestDto, PaymentResponseDto } from '../types';

export const initiatePayment = async (data: PaymentRequestDto): Promise<PaymentResponseDto> => {
  const res = await axiosClient.post<PaymentResponseDto>('/payments', data);
  return res.data;
};

export const refundPayment = async (id: number): Promise<PaymentResponseDto> => {
  const res = await axiosClient.post<PaymentResponseDto>(`/payments/${id}/refund`);
  return res.data;
};

export const getMyPayments = async (): Promise<PaymentResponseDto[]> => {
  const res = await axiosClient.get<PaymentResponseDto[]>('/payments/me');
  return res.data;
};

export const getOwnerPayments = async (): Promise<PaymentResponseDto[]> => {
  const res = await axiosClient.get<PaymentResponseDto[]>('/payments/owner');
  return res.data;
};

export const getAllPayments = async (): Promise<PaymentResponseDto[]> => {
  const res = await axiosClient.get<PaymentResponseDto[]>('/payments');
  return res.data;
};
