'use client';

import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';

interface PaymentStatusProps {
  status: 'initiating' | 'pending' | 'completed' | 'failed';
  error?: string;
  onRetry?: () => void;
}

export function PaymentStatus({ status, error, onRetry }: PaymentStatusProps) {
  if (status === 'initiating') {
    return (
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-6 text-center dark:border-blue-800 dark:bg-blue-900/20">
        <Spinner size="lg" />
        <p className="mt-4 font-medium text-blue-900 dark:text-blue-100">Initiating M-Pesa Payment...</p>
        <p className="text-sm text-blue-700 dark:text-blue-300">Please wait</p>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-800 dark:bg-amber-900/20">
        <div className="mb-4 flex justify-center">
          <svg className="h-16 w-16 animate-pulse text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-amber-900 dark:text-amber-100">Check your phone!</h3>
        <p className="mb-4 text-amber-700 dark:text-amber-300">
          We've sent an M-Pesa STK Push to your phone. Please enter your PIN to complete the payment.
        </p>
        <div className="mb-4 flex items-center justify-center gap-2 text-sm text-amber-600 dark:text-amber-400">
          <Spinner size="sm" />
          <span>Waiting for payment confirmation...</span>
        </div>
        <p className="text-xs text-amber-600 dark:text-amber-400">
          This may take up to 2 minutes. Don't close this page.
        </p>
      </div>
    );
  }

  if (status === 'completed') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center dark:border-green-800 dark:bg-green-900/20">
        <div className="mb-4 flex justify-center">
          <svg className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-green-900 dark:text-green-100">Payment Successful!</h3>
        <p className="text-green-700 dark:text-green-300">
          Your payment has been received. Your order is being processed.
        </p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
        <div className="mb-4 flex justify-center">
          <svg className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-red-900 dark:text-red-100">Payment Failed</h3>
        <p className="mb-4 text-red-700 dark:text-red-300">
          {error || 'Your payment could not be processed. Please try again.'}
        </p>
        {onRetry && (
          <Button onClick={onRetry} size="sm">
            Try Again
          </Button>
        )}
      </div>
    );
  }

  return null;
}
