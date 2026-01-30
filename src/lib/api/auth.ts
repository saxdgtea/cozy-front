import { apiClient } from '@/lib/api-client';

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export async function forgotPassword(data: ForgotPasswordRequest) {
  return apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', data);
}

export async function resetPassword(data: ResetPasswordRequest) {
  return apiClient.post<ResetPasswordResponse>('/auth/reset-password', data);
}

export async function verifyResetToken(token: string) {
  return apiClient.post<{ valid: boolean; message?: string }>('/auth/verify-reset-token', { token });
}
