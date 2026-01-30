import { apiClient } from '@/lib/api-client';

export interface MpesaPaymentRequest {
  phone: string;
  amount: number;
  orderReference: string;
  orderNumber?: string;
}

export interface MpesaPaymentResponse {
  checkoutRequestID: string;
  merchantRequestID: string;
  responseCode: string;
  responseDescription: string;
  customerMessage: string;
}

export interface MpesaPaymentStatus {
  checkoutRequestID: string;
  merchantRequestID: string;
  resultCode: number;
  resultDesc: string;
  amount: number;
  receiptNumber?: string;
  transactionDate?: string;
  phoneNumber: string;
  status: 'pending' | 'completed' | 'failed';
}

export async function initiateMpesaPayment(data: MpesaPaymentRequest): Promise<MpesaPaymentResponse> {
  return apiClient.post('/payment/mpesa/initiate', data);
}

export async function getMpesaPaymentStatus(checkoutRequestId: string): Promise<MpesaPaymentStatus> {
  return apiClient.get(`/payment/mpesa/query/${checkoutRequestId}`);
}

export async function getPaymentMethods() {
  return apiClient.get('/payment/methods');
}
