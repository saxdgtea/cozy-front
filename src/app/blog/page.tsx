'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/lib/utils';
import { type BlogPost } from '@/types';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const url = selectedCategory
          ? `${process.env.NEXT_PUBLIC_API_URL}/blog/posts?category=${selectedCategory}`
          : `${process.env.NEXT_PUBLIC_API_URL}/blog/posts`;

        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/blog/posts/categories`);
        if (res.ok) {
          const data = await res.json();
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };

    fetchPosts();
    fetchCategories();
  }, [selectedCategory]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">Blog</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Stay updated with the latest news, tips, and trends
        </p>
      </div>

      {/* Categories Filter */}
      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              !selectedCategory
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            All Posts
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Posts Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : posts.length === 0 ? (
        <div className="py-12 text-center text-gray-500 dark:text-gray-400">
          No blog posts found.
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`}>
              <Card hover className="overflow-hidden">
                {/* Featured Image */}
                {post.featuredImage && (
                  <div className="aspect-video overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                )}

                <CardBody>
                  {/* Category & Date */}
                  <div className="mb-3 flex items-center gap-2 text-sm">
                    {post.category && (
                      <Badge variant="info" size="sm">
                        {post.category}
                      </Badge>
                    )}
                    <span className="text-gray-500 dark:text-gray-400">
                      {formatDate(post.publishedAt, 'short')}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {post.title}
                  </h2>

                  {/* Excerpt */}
                  <p className="mb-4 text-gray-600 dark:text-gray-400 line-clamp-3">
                    {post.excerpt}
                  </p>

                  {/* Author */}
                  {post.author && (
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-white">
                        {post.author.name.charAt(0)}
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {post.author.name}
                      </span>
                    </div>
                  )}
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
