'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { type CartItem, type Product, type Order, type Coupon } from '@/types';
import { toast } from '@/components/ui/toast';
import { validateCoupon } from '@/lib/api/coupons';
import { generateOrderNumber } from '@/lib/utils';

interface AppliedCoupon {
  code: string;
  coupon: Coupon;
  discount: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  discountAmount: number;
  finalTotal: number;
  appliedCoupon: AppliedCoupon | null;
  isLoading: boolean;
  addItem: (product: Product, quantity?: number, options?: Record<string, string>) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  // Load cart and coupon from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cozycommerce_cart');
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Failed to load cart:', error);
        localStorage.removeItem('cozycommerce_cart');
      }
    }

    const savedCoupon = localStorage.getItem('cozycommerce_coupon');
    if (savedCoupon) {
      try {
        setAppliedCoupon(JSON.parse(savedCoupon));
      } catch (error) {
        console.error('Failed to load coupon:', error);
        localStorage.removeItem('cozycommerce_coupon');
      }
    }
  }, []);

  // Save cart to local storage whenever it changes
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('cozycommerce_cart', JSON.stringify(items));
    } else {
      localStorage.removeItem('cozycommerce_cart');
    }
  }, [items]);

  // Save coupon to local storage
  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('cozycommerce_coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('cozycommerce_coupon');
    }
  }, [appliedCoupon]);

  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const totalAmount = items.reduce(
    (total, item) => total + (item.product.salePrice || item.product.price) * item.quantity,
    0
  );
  const discountAmount = appliedCoupon?.discount || 0;
  const finalTotal = Math.max(0, totalAmount - discountAmount);

  const addItem = useCallback(
    (product: Product, quantity: number = 1, options?: Record<string, string>) => {
      setItems((prev) => {
        const existingItem = prev.find(
          (item) =>
            item.productId === product.id &&
            JSON.stringify(item.options) === JSON.stringify(options)
        );

        if (existingItem) {
          return prev.map((item) =>
            item.productId === product.id &&
            JSON.stringify(item.options) === JSON.stringify(options)
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }

        return [
          ...prev,
          {
            productId: product.id,
            product,
            quantity,
            ...(options && { options }),
          },
        ];
      });

      toast.success('Added to cart');
    },
    []
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(productId);
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
    toast.info('Cart cleared');
  }, []);

  const applyCoupon = useCallback(async (code: string) => {
    try {
      const response = await validateCoupon(code, totalAmount);

      if (!response.valid || !response.coupon) {
        toast.error(response.message || 'Invalid coupon code');
        return false;
      }

      setAppliedCoupon({
        code: code.toUpperCase(),
        coupon: response.coupon,
        discount: response.discount,
      });

      toast.success(`Coupon applied! You save ${response.discount.toFixed(2)}`);
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to apply coupon');
      return false;
    }
  }, [totalAmount]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    toast.info('Coupon removed');
  }, []);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setItems(
          data.data.map((item: any) => ({
            productId: item.productId,
            product: item.product,
            quantity: item.quantity,
            options: item.options || {},
          }))
        );
      }
    } catch (error) {
      console.error('Failed to refresh cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: CartContextValue = {
    items,
    itemCount,
    totalAmount,
    discountAmount,
    finalTotal,
    appliedCoupon,
    isLoading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    applyCoupon,
    removeCoupon,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
