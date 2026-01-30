'use client';

import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';

interface CouponInputProps {
  variant?: 'card' | 'simple';
}

export function CouponInput({ variant = 'simple' }: CouponInputProps) {
  const { appliedCoupon, applyCoupon, removeCoupon, totalAmount, finalTotal } = useCart();
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;

    setIsSubmitting(true);
    const success = await applyCoupon(code.trim());
    if (success) {
      setCode('');
    }
    setIsSubmitting(false);
  };

  if (variant === 'card') {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
        <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">Have a coupon?</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Enter coupon code"
            value={appliedCoupon ? appliedCoupon.code : code}
            onChange={(e) => setCode(e.target.value)}
            disabled={!!appliedCoupon}
            className="flex-1"
          />
          {appliedCoupon ? (
            <Button variant="ghost" size="sm" onClick={removeCoupon}>
              Remove
            </Button>
          ) : (
            <Button size="sm" onClick={handleApply} isLoading={isSubmitting} disabled={isSubmitting || !code.trim()}>
              Apply
            </Button>
          )}
        </div>
        {appliedCoupon && (
          <div className="mt-3 flex items-center justify-between rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              {appliedCoupon.coupon.description || 'Coupon applied'}
            </span>
            <Badge variant="success" size="sm">
              -{formatCurrency(appliedCoupon.discount)}
            </Badge>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          label="Coupon Code"
          placeholder="Enter your coupon code"
          value={appliedCoupon ? appliedCoupon.code : code}
          onChange={(e) => setCode(e.target.value)}
          disabled={!!appliedCoupon}
          className="flex-1"
        />
        {appliedCoupon ? (
          <Button variant="ghost" size="sm" onClick={removeCoupon} className="mt-6">
            Remove
          </Button>
        ) : (
          <Button size="sm" onClick={handleApply} isLoading={isSubmitting} disabled={isSubmitting || !code.trim()} className="mt-6">
            Apply
          </Button>
        )}
      </div>

      {/* Applied Coupon Display */}
      {appliedCoupon && (
        <div className="flex items-center justify-between rounded-lg bg-green-50 p-3 dark:bg-green-900/20">
          <div>
            <p className="font-medium text-green-900 dark:text-green-100">
              {appliedCoupon.coupon.description || 'Coupon Applied'}
            </p>
            <p className="text-xs text-green-700 dark:text-green-300">
              Code: {appliedCoupon.code}
            </p>
          </div>
          <Badge variant="success" size="sm">
            -{formatCurrency(appliedCoupon.discount)}
          </Badge>
        </div>
      )}

      {/* Order Summary with Discount */}
      {(appliedCoupon || totalAmount !== finalTotal) && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-green-600 dark:text-green-400">
                <span>Discount ({appliedCoupon.coupon.type === 'PERCENTAGE' ? `${appliedCoupon.coupon.value}%` : 'Coupon'})</span>
                <span>-{formatCurrency(appliedCoupon.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-gray-900 dark:text-white">
              <span>Total</span>
              <span>{formatCurrency(finalTotal)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
