'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/toast';
import { useMpesaPayment } from '@/hooks/useMpesaPayment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardBody } from '@/components/ui/card';
import { PaymentStatus } from '@/components/checkout/PaymentStatus';
import { CouponInput } from '@/components/checkout/CouponInput';
import { formatCurrency } from '@/lib/utils';

type CheckoutStep = 'form' | 'payment' | 'success';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalAmount, finalTotal, appliedCoupon, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const { payment, initiatePayment, resetPayment } = useMpesaPayment();

  const [step, setStep] = useState<CheckoutStep>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [orderId, setOrderId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  // Shipping form
  const [formData, setFormData] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Kenya',
  });

  useEffect(() => {
    if (!isAuthenticated && step === 'form') {
      router.push('/signin?redirect=/checkout');
    }
  }, [isAuthenticated]);

  if (items.length === 0) {
    router.push('/cart');
    return null;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.postalCode) {
      error('Please fill in all required fields');
      return false;
    }

    if (paymentMethod === 'mpesa') {
      const phoneRegex = /^254[0-9]{9}$/;
      if (!phoneRegex.test(phoneNumber)) {
        error('Please enter a valid M-Pesa phone number (format: 254XXXXXXXXX)');
        return false;
      }
    }

    return true;
  };

  const createOrder = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        router.push('/signin?redirect=/checkout');
        return null;
      }

      const orderData = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.salePrice || item.product.price,
          options: item.options,
        })),
        shippingAddress: {
          ...formData,
          fullName: `${formData.firstName} ${formData.lastName}`,
        },
        shippingMethod,
        paymentMethod,
        phoneNumber: paymentMethod === 'mpesa' ? phoneNumber : formData.phone,
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create order');
      }

      return data.data;
    } catch (err: any) {
      error(err.message || 'Failed to create order');
      setIsLoading(false);
      return null;
    }
  };

  const handleMpesaPayment = async () => {
    const order = await createOrder();
    if (!order) return;

    setOrderId(order.id);
    setOrderNumber(order.orderNumber);
    setStep('payment');

    // Initiate M-Pesa STK Push
    const result = await initiatePayment(
      phoneNumber,
      orderTotal,
      order.id,
      order.orderNumber
    );

    if (!result.success) {
      // Payment initiation failed, reset to form
      setStep('form');
    }
  };

  const handleCardPayment = async () => {
    const order = await createOrder();
    if (!order) return;

    // For card payment, just create order (assume payment will be handled separately)
    success('Order placed! Please complete card payment.');
    clearCart();
    router.push(`/dashboard/orders/${order.id}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (paymentMethod === 'mpesa') {
      await handleMpesaPayment();
    } else {
      await handleCardPayment();
    }
  };

  // Handle payment completion
  useEffect(() => {
    if (payment.status === 'completed' && orderId) {
      success('Payment successful! Your order has been confirmed.');
      clearCart();
      setTimeout(() => {
        router.push(`/dashboard/orders/${orderId}`);
      }, 2000);
    }
  }, [payment.status]);

  const handleRetryPayment = () => {
    resetPayment();
    setStep('form');
  };

  const shippingCost = shippingMethod === 'express' ? 500 : 0;
  const orderTotal = finalTotal + shippingCost;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">Checkout</h1>

      {step === 'form' && (
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <Card>
              <CardBody>
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Shipping Information
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="sm:col-span-2"
                  />
                  <Input label="City" name="city" value={formData.city} onChange={handleInputChange} required />
                  <Input
                    label="Postal Code"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </CardBody>
            </Card>

            {/* Shipping Method */}
            <Card>
              <CardBody>
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Shipping Method
                </h2>

                <div className="space-y-3">
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-4 ${
                    shippingMethod === 'standard' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div>
                      <span className="block font-medium text-gray-900 dark:text-white">Standard Shipping</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">3-5 business days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-green-600">Free</span>
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="standard"
                        checked={shippingMethod === 'standard'}
                        onChange={(e) => setShippingMethod(e.target.value as any)}
                        className="h-4 w-4 text-primary"
                      />
                    </div>
                  </label>

                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-4 ${
                    shippingMethod === 'express' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div>
                      <span className="block font-medium text-gray-900 dark:text-white">Express Shipping</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">1-2 business days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(500)}
                      </span>
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="express"
                        checked={shippingMethod === 'express'}
                        onChange={(e) => setShippingMethod(e.target.value as any)}
                        className="h-4 w-4 text-primary"
                      />
                    </div>
                  </label>
                </div>
              </CardBody>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardBody>
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Payment Method
                </h2>

                <div className="space-y-3">
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-4 ${
                    paymentMethod === 'mpesa' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white text-sm font-bold">
                        MP
                      </div>
                      <div>
                        <span className="block font-medium text-gray-900 dark:text-white">M-Pesa</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Instant payment via mobile</span>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="mpesa"
                      checked={paymentMethod === 'mpesa'}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="h-4 w-4 text-primary"
                    />
                  </label>

                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-4 ${
                    paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-center gap-3">
                      <svg className="h-10 w-10 text-blue-900" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
                      </svg>
                      <div>
                        <span className="block font-medium text-gray-900 dark:text-white">Credit/Debit Card</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Visa, Mastercard</span>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="h-4 w-4 text-primary"
                    />
                  </label>
                </div>

                {paymentMethod === 'mpesa' && (
                  <div className="mt-4 rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                    <div className="flex items-center gap-3 mb-3">
                      <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="font-medium text-green-900 dark:text-green-100">M-Pesa Express</p>
                        <p className="text-xs text-green-700 dark:text-green-300">
                          You will receive a prompt on your phone to enter your M-Pesa PIN
                        </p>
                      </div>
                    </div>
                    <Input
                      label="M-Pesa Phone Number"
                      type="tel"
                      placeholder="2547XXXXXXXX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      helperText="Format: 254 followed by 9 digits (e.g., 254712345678)"
                    />
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            {/* Coupon Section */}
            <CouponInput variant="card" />

            <Card className="sticky top-24">
              <CardBody>
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Order Summary
                </h2>

                <div className="mb-4 space-y-3">
                  {items.map((item) => (
                    <div key={item.productId} className="flex gap-3">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded bg-gray-100">
                        {item.product.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-300">📦</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency((item.product.salePrice || item.product.price) * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                                <hr className="my-4 border-gray-200 dark:border-gray-700" />

                <div className="space-y-2 text-sm">
                  {appliedCoupon && (
                    <div className="flex justify-between text-green-600 dark:text-green-400">
                      <span>Discount ({appliedCoupon.coupon.type === 'PERCENTAGE' ? `${appliedCoupon.coupon.value}%` : 'Coupon'})</span>
                      <span>-{formatCurrency(appliedCoupon.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
                    </span>
                  </div>
                </div>

                <hr className="my-4 border-gray-200 dark:border-gray-700" />

                <div className="mb-6 flex justify-between">
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                  <span className="text-lg font-bold text-primary">
                    {formatCurrency(orderTotal)}
                  </span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  {paymentMethod === 'mpesa' ? 'Pay with M-Pesa' : 'Place Order'}
                </Button>

                <p className="mt-4 text-xs text-center text-gray-500 dark:text-gray-400">
                  By placing this order, you agree to our Terms of Service and Privacy Policy.
                </p>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Secured by M-Pesa
                </div>
              </CardBody>
            </Card>
          </div>
        </form>
      )}

      {step === 'payment' && (
        <div className="max-w-lg mx-auto">
          <Card>
            <CardBody>
              <div className="mb-6">
                <p className="text-sm text-gray-500 dark:text-gray-400">Order Number</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{orderNumber}</p>
              </div>
              <PaymentStatus
                status={payment.status}
                error={payment.error}
                onRetry={handleRetryPayment}
              />
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
