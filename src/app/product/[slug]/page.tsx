'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { formatCurrency, calculateDiscountPercentage, getStockStatus } from '@/lib/utils';
import { type Product, type Review } from '@/types';
import { ReviewForm } from '@/components/product/ReviewForm';
import { ReviewList } from '@/components/product/ReviewList';
import { getMyReviews } from '@/lib/api/reviews';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const { success, error } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [userReview, setUserReview] = useState<Review | undefined>();
  const [reviewKey, setReviewKey] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/slug/${params.slug}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.data);
          if (data.data.images?.[0]) setSelectedImage(0);
        } else {
          error('Product not found');
          router.push('/shop');
        }
      } catch (err) {
        console.error('Failed to fetch product:', err);
        error('Failed to load product');
        router.push('/shop');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchProduct();
    }
  }, [params.slug]);

  // Fetch user's review for this product
  useEffect(() => {
    const fetchUserReview = async () => {
      if (!user || !product) return;
      try {
        const response = await getMyReviews();
        const review = response.data.find((r: Review) => r.productId === product.id);
        setUserReview(review);
      } catch (error) {
        console.error('Failed to fetch user review:', error);
      }
    };
    fetchUserReview();
  }, [user, product]);

  const handleAddToCart = () => {
    if (!product) return;
    if (product.stock <= 0) {
      error('This product is out of stock');
      return;
    }
    addToCart(product, quantity, selectedVariant);
    success('Added to cart');
  };

  const handleAddToWishlist = () => {
    if (!product) return;
    addToWishlist(product);
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= (product?.stock || 1)) {
      setQuantity(newQuantity);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Product not found</p>
      </div>
    );
  }

  const stockStatus = getStockStatus(product.stock);
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const displayPrice = hasDiscount ? product.salePrice : product.price;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
            {product.images?.[selectedImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-6xl text-gray-300">
                📦
              </div>
            )}
            {hasDiscount && (
              <Badge variant="error" className="absolute left-4 top-4">
                -{calculateDiscountPercentage(product.price, product.salePrice!)}% OFF
              </Badge>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === idx
                      ? 'border-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-sm text-primary">{product.category?.name}</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{product.name}</h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              SKU: {product.sku}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(displayPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xl text-gray-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            <Badge variant={stockStatus.status === 'in_stock' ? 'success' : stockStatus.status === 'low_stock' ? 'warning' : 'error'}>
              {stockStatus.label}
            </Badge>
          </div>

          <p className="text-gray-600 dark:text-gray-400">{product.description}</p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4">
              {product.variants.map((variant) => (
                <div key={variant.name}>
                  <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                    {variant.name}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((option) => (
                      <button
                        key={option}
                        onClick={() => setSelectedVariant({ ...selectedVariant, [variant.name]: option })}
                        className={`rounded-lg border-2 px-4 py-2 text-sm transition-colors ${
                          selectedVariant[variant.name] === option
                            ? 'border-primary bg-primary text-white'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Quantity
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <span className="flex h-10 w-16 items-center justify-center text-lg font-medium text-gray-900 dark:text-white">
                {quantity}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= product.stock}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              size="lg"
              fullWidth
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1"
            >
              {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button
              size="lg"
              variant={isInWishlist(product.id) ? 'secondary' : 'outline'}
              onClick={handleAddToWishlist}
            >
              <svg className="h-5 w-5" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Button>
          </div>

          {/* Product Details */}
          <Card>
            <CardBody>
              <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">Product Details</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500 dark:text-gray-400">Availability:</dt>
                  <dd className={`font-medium ${stockStatus.color}`}>{stockStatus.label}</dd>
                </div>
                {product.brand && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">Brand:</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">{product.brand}</dd>
                  </div>
                )}
                {product.material && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">Material:</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">{product.material}</dd>
                  </div>
                )}
                {product.dimensions && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">Dimensions:</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">{product.dimensions}</dd>
                  </div>
                )}
              </dl>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Customer Reviews</h2>
          <ReviewForm product={product} onSuccess={() => {
            setReviewKey((k) => k + 1);
            if (user && product) {
              getMyReviews().then((response) => {
                const review = response.data.find((r: Review) => r.productId === product.id);
                setUserReview(review);
              });
            }
          }} />
        </div>
        <ReviewList key={reviewKey} product={product} userReview={userReview} />
      </div>
    </div>
  );
}
