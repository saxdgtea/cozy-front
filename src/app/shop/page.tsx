'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useUI } from '@/contexts/UIContext';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { formatCurrency, calculateDiscountPercentage } from '@/lib/utils';
import { type Product, type Category } from '@/types';

export default function ShopPage() {
  const searchParams = useSearchParams();
  const { viewMode } = useUI();
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const category = searchParams.get('category');
  const search = searchParams.get('search') || searchParams.get('q');
  const sort = searchParams.get('sort') || 'createdAt';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 12;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Build query parameters
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          sort,
        });

        if (category) params.append('category', category);
        if (search) params.append('search', search);

        // Fetch products
        const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?${params}`);
        if (productsRes.ok) {
          const data = await productsRes.json();
          setProducts(data.data);
          setTotalCount(data.total || 0);
        }

        // Fetch categories for sidebar
        if (categories.length === 0) {
          const categoriesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`);
          if (categoriesRes.ok) {
            const data = await categoriesRes.json();
            setCategories(data.data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [category, search, sort, page]);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  const handleAddToWishlist = (product: Product) => {
    addToWishlist(product);
  };

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64">
          <Card>
            <CardBody>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Categories
              </h2>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/shop"
                    className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                      !category
                        ? 'bg-primary text-white'
                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                    }`}
                  >
                    All Products
                  </a>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={`/shop?category=${cat.slug}`}
                      className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                        category === cat.slug
                          ? 'bg-primary text-white'
                          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                      }`}
                    >
                      {cat.name}
                      <span className="ml-2 text-xs text-gray-400">
                        ({cat.productCount || 0})
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Sort By
                </h2>
                <div className="space-y-2">
                  <a
                    href={`/shop?${new URLSearchParams({ ...Object.fromEntries(searchParams), sort: 'createdAt' })}`}
                    className={`block px-3 py-2 text-sm ${
                      sort === 'createdAt'
                        ? 'font-medium text-primary'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Newest
                  </a>
                  <a
                    href={`/shop?${new URLSearchParams({ ...Object.fromEntries(searchParams), sort: 'price' })}`}
                    className={`block px-3 py-2 text-sm ${
                      sort === 'price'
                        ? 'font-medium text-primary'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Price: Low to High
                  </a>
                  <a
                    href={`/shop?${new URLSearchParams({ ...Object.fromEntries(searchParams), sort: '-price' })}`}
                    className={`block px-3 py-2 text-sm ${
                      sort === '-price'
                        ? 'font-medium text-primary'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Price: High to Low
                  </a>
                  <a
                    href={`/shop?${new URLSearchParams({ ...Object.fromEntries(searchParams), sort: 'name' })}`}
                    className={`block px-3 py-2 text-sm ${
                      sort === 'name'
                        ? 'font-medium text-primary'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Name: A to Z
                  </a>
                </div>
              </div>
            </CardBody>
          </Card>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {category
                  ? categories.find((c) => c.slug === category)?.name || 'Products'
                  : 'All Products'}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {totalCount} products found
              </p>
            </div>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No products found. Try adjusting your filters.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-6 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {products.map((product) => (
                  <div key={product.id} className="group">
                    <Card variant="outlined" hover className="overflow-hidden p-0">
                      <div className="relative aspect-square overflow-hidden bg-gray-100">
                        <a href={`/product/${product.slug}`}>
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
                        </a>

                        <div className="absolute left-2 top-2 flex flex-col gap-1">
                          {product.isFeatured && <Badge variant="info" size="sm">Featured</Badge>}
                          {product.salePrice && product.salePrice < product.price && (
                            <Badge variant="error" size="sm">
                              -{calculateDiscountPercentage(product.price, product.salePrice)}%
                            </Badge>
                          )}
                        </div>

                        <button
                          onClick={() => handleAddToWishlist(product)}
                          className={`absolute right-2 top-2 rounded-full p-2 transition-colors ${
                            isInWishlist(product.id)
                              ? 'bg-red-500 text-white'
                              : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
                          }`}
                        >
                          <svg className="h-5 w-5" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>

                        <div className="absolute bottom-2 left-2 right-2 translate-y-full opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                          <Button
                            size="sm"
                            fullWidth
                            onClick={() => handleAddToCart(product)}
                            disabled={product.stock <= 0}
                          >
                            {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                          </Button>
                        </div>
                      </div>

                      <div className="p-4">
                        <a href={`/product/${product.slug}`}>
                          <h3 className="mb-1 truncate text-sm font-medium text-gray-900 dark:text-white">
                            {product.name}
                          </h3>
                        </a>
                        <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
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
                      </div>
                    </Card>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {page > 1 && (
                    <a
                      href={`/shop?${new URLSearchParams({
                        ...Object.fromEntries(searchParams),
                        page: (page - 1).toString(),
                      })}`}
                    >
                      <Button variant="outline" size="sm">
                        Previous
                      </Button>
                    </a>
                  )}
                  <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">
                    Page {page} of {totalPages}
                  </span>
                  {page < totalPages && (
                    <a
                      href={`/shop?${new URLSearchParams({
                        ...Object.fromEntries(searchParams),
                        page: (page + 1).toString(),
                      })}`}
                    >
                      <Button variant="outline" size="sm">
                        Next
                      </Button>
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
