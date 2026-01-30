'use client';

import { useState, useCallback, useRef } from 'react';
import { initiateMpesaPayment, getMpesaPaymentStatus, type MpesaPaymentStatus } from '@/lib/api/payment';

export interface PaymentState {
  status: 'idle' | 'initiating' | 'pending' | 'completed' | 'failed';
  checkoutRequestId?: string;
  merchantRequestId?: string;
  receiptNumber?: string;
  error?: string;
}

export function useMpesaPayment() {
  const [payment, setPayment] = useState<PaymentState>({ status: 'idle' });
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startPolling = useCallback((checkoutRequestId: string) => {
    // Clear any existing interval
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    // Poll for payment status every 3 seconds
    pollIntervalRef.current = setInterval(async () => {
      try {
        const status = await getMpesaPaymentStatus(checkoutRequestId);

        if (status.status === 'completed') {
          setPayment({
            status: 'completed',
            checkoutRequestId: status.checkoutRequestID,
            merchantRequestId: status.merchantRequestID,
            receiptNumber: status.receiptNumber,
          });
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
        } else if (status.status === 'failed') {
          setPayment({
            status: 'failed',
            checkoutRequestId: status.checkoutRequestID,
            error: status.resultDesc || 'Payment failed',
          });
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
        }
      } catch (error) {
        console.error('Error polling payment status:', error);
      }
    }, 3000);

    // Stop polling after 5 minutes (max wait time for M-Pesa STK Push)
    setTimeout(() => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        setPayment((prev) =>
          prev.status === 'pending' ? { status: 'failed', error: 'Payment timed out. Please try again.' } : prev
        );
      }
    }, 5 * 60 * 1000);
  }, []);

  const initiatePayment = useCallback(async (phone: string, amount: number, orderReference: string, orderNumber?: string) => {
    setPayment({ status: 'initiating' });

    try {
      const response = await initiateMpesaPayment({
        phone,
        amount,
        orderReference,
        orderNumber,
      });

      // Check if response is successful
      if (response.responseCode === '0') {
        setPayment({
          status: 'pending',
          checkoutRequestId: response.checkoutRequestID,
          merchantRequestId: response.merchantRequestID,
        });

        // Start polling for payment status
        startPolling(response.checkoutRequestID);

        return {
          success: true,
          message: response.customerMessage || 'Please enter your M-Pesa PIN on your phone.',
        };
      } else {
        setPayment({
          status: 'failed',
          error: response.responseDescription || 'Payment initiation failed',
        });

        return {
          success: false,
          message: response.responseDescription || 'Payment initiation failed',
        };
      }
    } catch (error: any) {
      setPayment({
        status: 'failed',
        error: error.response?.data?.message || 'Payment failed',
      });

      return {
        success: false,
        message: error.response?.data?.message || 'Payment failed',
      };
    }
  }, [startPolling]);

  const resetPayment = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setPayment({ status: 'idle' });
  }, []);

  return {
    payment,
    initiatePayment,
    resetPayment,
  };
}
