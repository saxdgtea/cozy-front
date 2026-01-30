import { apiClient } from '@/lib/api-client';
import { type Coupon } from '@/types';

export interface ValidateCouponResponse {
  valid: boolean;
  coupon?: Coupon;
  discount: number;
  message?: string;
}

export interface ApplyCouponResponse {
  success: boolean;
  discount: number;
  message?: string;
}

export async function validateCoupon(code: string, cartTotal: number) {
  return apiClient.post<ValidateCouponResponse>('/coupons/validate', { code, cartTotal });
}

export async function applyCoupon(code: string) {
  return apiClient.post<ApplyCouponResponse>('/coupons/apply', { code });
}

export async function getAvailableCoupons() {
  return apiClient.get<{ data: Coupon[] }>('/coupons/available');
}
