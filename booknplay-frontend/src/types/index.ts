export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  email: string;
  roles: string[];
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  roles?: string[];
}

export interface PasswordChangeDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface RoleDto {
  id: number;
  name: string;
}

export interface UserDto {
  id: number;
  name: string;
  email: string;
  phone?: string;
  roles: RoleDto[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AddressDto {
  street: string;
  city: string;
}

export interface TurfSportOptionDto {
  sportType: SportType;
  isIndoor: boolean;
}

export type SportType =
  | 'FOOTBALL'
  | 'CRICKET'
  | 'BADMINTON'
  | 'TENNIS'
  | 'BASKETBALL'
  | 'VOLLEYBALL'
  | 'TABLE_TENNIS';

export interface TurfRequestDto {
  name: string;
  address: AddressDto;
  sportOptions: TurfSportOptionDto[];
  pricePerHour: number;
  availableFrom: string; // HH:mm
  availableTo: string;   // HH:mm
}

export interface TurfResponseDto {
  id: number;
  ownerId: number;
  name: string;
  address: AddressDto;
  pricePerHour: number;
  availableFrom: string;
  availableTo: string;
  sportOptions: TurfSportOptionDto[];
}

export interface SlotDto {
  id: number;
  turfId: number;
  date: string;       // YYYY-MM-DD
  from: string;       // HH:mm
  to: string;         // HH:mm
  booked: boolean;
}

export interface BookingRequestDto {
  turfId: number;
  slotIds: number[];
}

export interface BookingResponseDto {
  bookingId: number;
  userId: number;
  turfId: number;
  totalAmount: number;
  slotIds: number[];
  bookingTime: string;
}

export interface PaymentRequestDto {
  bookingId: number;
  amount?: number;
}

export interface PaymentResponseDto {
  paymentId: number;
  bookingId: number;
  payerUserId: number;
  turfOwnerId: number;
  amount: number;
  status: 'INITIATED' | 'SUCCESS' | 'FAILED';
  createdAt: string;
}

export interface NotificationResponse {
  id: number;
  type: 'BOOKING_SUCCESS' | 'PAYMENT_SUCCESS';
  bookingId?: number;
  paymentId?: number;
  turfId: number;
  recipientUserId: number;
  turfOwnerId: number;
  message: string;
  createdAt: string;
}

export interface AuthUser {
  email: string;
  roles: string[];
}
