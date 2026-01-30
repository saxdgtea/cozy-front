'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Trash2, Plus, Minus } from '@/components/ui/icons';
import { CouponInput } from '@/components/checkout/CouponInput';

export default function CartPage() {
  const { items, itemCount, totalAmount, updateQuantity, removeItem, clearCart, appliedCoupon, finalTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-6 text-6xl">🛒</div>
          <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mb-8 text-gray-600 dark:text-gray-400">
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <Link href="/shop">
            <Button size="lg">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardBody>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={`${item.productId}-${JSON.stringify(item.options)}`} className="flex gap-4 border-b border-gray-200 pb-4 last:border-0 dark:border-gray-700 last:pb-0">
                    {/* Product Image */}
                    <Link href={`/product/${item.product.slug}`} className="flex-shrink-0">
                      <div className="h-24 w-24 overflow-hidden rounded-lg bg-gray-100">
                        {item.product.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-2xl text-gray-300">
                            📦
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Product Info */}
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between">
                        <div>
                          <Link href={`/product/${item.product.slug}`}>
                            <h3 className="font-medium text-gray-900 dark:text-white hover:text-primary">
                              {item.product.name}
                            </h3>
                          </Link>
                          {item.options && Object.keys(item.options).length > 0 && (
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {Object.entries(item.options).map(([key, value]) => (
                                <span key={key} className="mr-2">
                                  {key}: {value}
                                </span>
                              ))}
                            </p>
                          )}
                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {item.product.category?.name}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-gray-400 hover:text-red-500"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="px-2 py-1 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-gray-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="px-2 py-1 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                            disabled={item.quantity >= item.product.stock}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="font-bold text-gray-900 dark:text-white">
                            {formatCurrency(
                              (item.product.salePrice || item.product.price) * item.quantity
                            )}
                          </p>
                          {item.product.salePrice && (
                            <p className="text-xs text-gray-400 line-through">
                              {formatCurrency(item.product.price * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between">
                <Button variant="ghost" onClick={clearCart}>
                  Clear Cart
                </Button>
                <Link href="/shop">
                  <Button variant="outline">Continue Shopping</Button>
                </Link>
              </div>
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

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount ({appliedCoupon.coupon.type === 'PERCENTAGE' ? `${appliedCoupon.coupon.value}%` : 'Coupon'})</span>
                    <span>-{formatCurrency(appliedCoupon.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Tax</span>
                  <span className="font-medium text-gray-900 dark:text-white">Calculated at checkout</span>
                </div>
              </div>

              <hr className="my-4 border-gray-200 dark:border-gray-700" />

              <div className="mb-6 flex justify-between">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(finalTotal)}
                </span>
              </div>

              <Link href="/checkout">
                <Button size="lg" fullWidth>
                  Proceed to Checkout
                </Button>
              </Link>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure checkout powered by M-Pesa
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
