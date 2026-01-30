'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { formatCurrency, calculateDiscountPercentage } from '@/lib/utils';
import { type Product } from '@/types';

export default function HomePage() {
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist } = useWishlist();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch featured products
        const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?featured=true&limit=8`);
        if (productsRes.ok) {
          const data = await productsRes.json();
          setFeaturedProducts(data.data);
        }

        // Fetch categories
        const categoriesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`);
        if (categoriesRes.ok) {
          const data = await categoriesRes.json();
          setCategories(data.data.slice(0, 6));
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  const handleAddToWishlist = (product: Product) => {
    addToWishlist(product);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary to-blue-700 text-white">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="mb-6 text-4xl font-bold md:text-6xl">
              Welcome to CozyCommerce
            </h1>
            <p className="mb-8 text-lg text-blue-100 md:text-xl">
              Discover amazing products at unbeatable prices. Shop the latest trends with fast delivery across Kenya.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/shop">
                <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                  Shop Now
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  Browse Categories
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f8fafc" className="dark:fill-gray-900"/>
          </svg>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
            Shop by Category
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Browse our wide selection of categories
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className="group"
            >
              <Card hover className="overflow-hidden">
                <div className="relative h-48 overflow-hidden bg-gray-200">
                  {category.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-gray-400">
                      📦
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {category.productCount || 0} products
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="bg-gray-100 dark:bg-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
                Featured Products
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Check out our handpicked selection
              </p>
            </div>
            <Link href="/shop">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
              No featured products available at the moment.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <div key={product.id} className="group">
                  <Card variant="outlined" hover className="overflow-hidden p-0">
                    {/* Product Image */}
                    <div className="relative aspect-square overflow-hidden bg-gray-100">
                      <Link href={`/product/${product.slug}`}>
                        {product.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-4xl text-gray-300">
                            📦
                          </div>
                        )}
                      </Link>

                      {/* Badges */}
                      <div className="absolute left-2 top-2 flex flex-col gap-1">
                        {product.isFeatured && (
                          <Badge variant="info" size="sm">Featured</Badge>
                        )}
                        {product.salePrice && product.salePrice < product.price && (
                          <Badge variant="error" size="sm">
                            -{calculateDiscountPercentage(product.price, product.salePrice)}%
                          </Badge>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={() => handleAddToWishlist(product)}
                        className={`absolute right-2 top-2 rounded-full p-2 transition-colors ${
                          isInWishlist(product.id)
                            ? 'bg-red-500 text-white'
                            : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
                        }`}
                        aria-label="Add to wishlist"
                      >
                        <svg className="h-5 w-5" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      {/* Quick Actions */}
                      <div className="absolute bottom-2 left-2 right-2 translate-y-full opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                        <Button
                          size="sm"
                          fullWidth
                          onClick={() => handleAddToCart(product)}
                          className="bg-primary hover:bg-primary-hover"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <Link href={`/product/${product.slug}`}>
                        <h3 className="mb-1 truncate text-sm font-medium text-gray-900 dark:text-white">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="mb-2 truncate text-xs text-gray-500 dark:text-gray-400">
                        {product.category?.name}
                      </p>
                      <div className="flex items-center gap-2">
                        {product.salePrice && product.salePrice < product.price ? (
                          <>
                            <span className="text-lg font-bold text-primary">
                              {formatCurrency(product.salePrice)}
                            </span>
                            <span className="text-sm text-gray-400 line-through">
                              {formatCurrency(product.price)}
                            </span>
                          </>
                        ) : (
                          <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </div>

                      {/* Stock Status */}
                      {product.stock <= 0 && (
                        <Badge variant="error" size="sm" className="mt-2">
                          Out of Stock
                        </Badge>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mb-4 inline-flex rounded-full bg-blue-100 p-4 dark:bg-blue-900/30">
              <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              Free Shipping
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Free shipping on orders over KES 5,000
            </p>
          </div>

          <div className="text-center">
            <div className="mb-4 inline-flex rounded-full bg-green-100 p-4 dark:bg-green-900/30">
              <svg className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              Secure Payment
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Pay securely with M-Pesa, Visa, or Mastercard
            </p>
          </div>

          <div className="text-center">
            <div className="mb-4 inline-flex rounded-full bg-amber-100 p-4 dark:bg-amber-900/30">
              <svg className="h-8 w-8 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              Easy Returns
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              30-day return policy for your peace of mind
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-primary py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Stay in the Loop</h2>
          <p className="mb-8 text-blue-100">
            Subscribe to our newsletter for exclusive deals and updates
          </p>
          <form className="mx-auto max-w-md">
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <Button className="bg-white text-primary hover:bg-gray-100">
                Subscribe
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
