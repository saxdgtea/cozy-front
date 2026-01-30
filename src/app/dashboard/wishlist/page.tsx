'use client';

import Link from 'next/link';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, calculateDiscountPercentage } from '@/lib/utils';
import { Heart } from '@/components/ui/icons';

export default function WishlistPage() {
  const { items, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();

  const handleAddToCart = (product: any) => {
    addToCart(product);
  };

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-4xl">
          <Heart className="h-10 w-10 text-gray-400" />
        </div>
        <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
          Your wishlist is empty
        </h2>
        <p className="mb-6 text-gray-600 dark:text-gray-400">
          Save items you love by clicking the heart icon
        </p>
        <Link href="/shop">
          <Button>Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        My Wishlist ({items.length})
      </h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <div key={item.productId}>
            <Card variant="outlined" className="overflow-hidden">
              <div className="relative aspect-square overflow-hidden bg-gray-100">
                <Link href={`/product/${item.product.slug}`}>
                  {item.product.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-gray-300">
                      📦
                    </div>
                  )}
                </Link>

                {item.product.salePrice && item.product.salePrice < item.product.price && (
                  <Badge variant="error" className="absolute left-2 top-2">
                    -{calculateDiscountPercentage(item.product.price, item.product.salePrice)}%
                  </Badge>
                )}

                <button
                  onClick={() => removeItem(item.productId)}
                  className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow-md hover:bg-gray-100"
                  aria-label="Remove from wishlist"
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
              </div>

              <div className="p-4">
                <Link href={`/product/${item.product.slug}`}>
                  <h3 className="mb-1 truncate text-sm font-medium text-gray-900 dark:text-white">
                    {item.product.name}
                  </h3>
                </Link>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
                  {item.product.category?.name}
                </p>
                <div className="mb-3 flex items-center gap-2">
                  {item.product.salePrice && item.product.salePrice < item.product.price ? (
                    <>
                      <span className="font-bold text-primary">
                        {formatCurrency(item.product.salePrice)}
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        {formatCurrency(item.product.price)}
                      </span>
                    </>
                  ) : (
                    <span className="font-bold text-gray-900 dark:text-white">
                      {formatCurrency(item.product.price)}
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  fullWidth
                  onClick={() => handleAddToCart(item.product)}
                  disabled={item.product.stock <= 0}
                >
                  {item.product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
