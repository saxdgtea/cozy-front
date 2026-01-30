'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { type Product, type WishlistItem } from '@/types';
import { toast } from '@/components/ui/toast';

interface WishlistContextValue {
  items: WishlistItem[];
  itemCount: number;
  isLoading: boolean;
  addItem: (product: Product) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load wishlist from local storage on mount
  useEffect(() => {
    const savedWishlist = localStorage.getItem('cozycommerce_wishlist');
    if (savedWishlist) {
      try {
        setItems(JSON.parse(savedWishlist));
      } catch (error) {
        console.error('Failed to load wishlist:', error);
        localStorage.removeItem('cozycommerce_wishlist');
      }
    }
  }, []);

  // Save wishlist to local storage whenever it changes
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('cozycommerce_wishlist', JSON.stringify(items));
    } else {
      localStorage.removeItem('cozycommerce_wishlist');
    }
  }, [items]);

  const itemCount = items.length;

  const addItem = useCallback(async (product: Product) => {
    const exists = items.some((item) => item.productId === product.id);

    if (exists) {
      toast.info('Already in wishlist');
      return;
    }

    // Try to sync with server if logged in
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: product.id }),
          credentials: 'include',
        });

        if (res.ok) {
          const data = await res.json();
          setItems(data.data);
        } else {
          throw new Error(data.message);
        }
      } catch (error) {
        console.error('Failed to sync wishlist with server:', error);
        // Fallback to local-only wishlist
        setItems((prev) => [
          ...prev,
          { productId: product.id, product, addedAt: new Date().toISOString() },
        ]);
      }
    } else {
      setItems((prev) => [
        ...prev,
        { productId: product.id, product, addedAt: new Date().toISOString() },
      ]);
    }

    toast.success('Added to wishlist');
  }, [items]);

  const removeItem = useCallback(
    async (productId: string) => {
      // Try to sync with server if logged in
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/wishlist/${productId}`,
            {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              credentials: 'include',
            }
          );

          if (res.ok) {
            setItems((prev) => prev.filter((item) => item.productId !== productId));
            toast.success('Removed from wishlist');
            return;
          }
        } catch (error) {
          console.error('Failed to sync with server:', error);
        }
      }

      setItems((prev) => prev.filter((item) => item.productId !== productId));
      toast.success('Removed from wishlist');
    },
    []
  );

  const clearWishlist = useCallback(() => {
    setItems([]);
    toast.info('Wishlist cleared');
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const refreshWishlist = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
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
            addedAt: item.addedAt,
          }))
        );
      }
    } catch (error) {
      console.error('Failed to refresh wishlist:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: WishlistContextValue = {
    items,
    itemCount,
    isLoading,
    addItem,
    removeItem,
    clearWishlist,
    isInWishlist,
    refreshWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}
