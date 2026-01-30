'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/lib/utils';
import { type BlogPost } from '@/types';

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/blog/posts/${params.slug}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data.data);

          // Fetch related posts
          if (data.data.category) {
            const relatedRes = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/blog/posts?category=${data.data.category}&limit=4`
            );
            if (relatedRes.ok) {
              const relatedData = await relatedRes.json();
              setRelatedPosts(relatedData.data.filter((p: BlogPost) => p.id !== data.data.id).slice(0, 4));
            }
          }
        } else {
          router.push('/blog');
        }
      } catch (error) {
        console.error('Failed to fetch post:', error);
        router.push('/blog');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchPost();
    }
  }, [params.slug]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Post not found</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section with Featured Image */}
      {post.featuredImage && (
        <div className="relative h-[300px] md:h-[400px] overflow-hidden bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.featuredImage}
            alt={post.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 px-4 py-8 text-white">
            <div className="container mx-auto">
              <div className="flex items-center gap-3 mb-4">
                {post.categories && post.categories.length > 0 && post.categories[0].name && (
                  <Badge variant="info" className="bg-white/20 text-white hover:bg-white/30">
                    {post.categories && post.categories.length > 0 && post.categories[0].name}
                  </Badge>
                )}
                <span className="text-sm opacity-90">
                  {post.publishedAt ? formatDate(post.publishedAt, 'long') : 'Draft'}
                </span>
                <span className="text-sm opacity-90">
                  {Math.ceil(post.content.split(' ').length / 200)} min read
                </span>
              </div>
              <h1 className="text-2xl font-bold md:text-4xl">{post.title}</h1>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-primary">Blog</Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white">{post.title}</span>
        </nav>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Article Content */}
          <article className="lg:col-span-2">
            {!post.featuredImage && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  {post.categories && post.categories.length > 0 && post.categories[0].name && (
                    <Badge variant="info">{post.categories && post.categories.length > 0 && post.categories[0].name}</Badge>
                  )}
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {post.publishedAt ? formatDate(post.publishedAt, 'long') : 'Draft'}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {Math.ceil(post.content.split(' ').length / 200)} min read
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
                  {post.title}
                </h1>
              </div>
            )}

            {/* Excerpt */}
            {post.excerpt && (
              <p className="mb-6 text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                {post.excerpt}
              </p>
            )}

            {/* Author Info */}
            {post.author && (
              <div className="mb-8 flex items-center gap-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
                  {post.author.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{post.author.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Author
                  </p>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/blog?tag=${tag.slug}`}
                    className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-primary hover:text-white dark:bg-gray-800 dark:text-gray-300"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Share & Navigation */}
            <div className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-700">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Share this article
                  </p>
                  <div className="flex gap-2">
                    <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">Facebook</button>
                    <button className="rounded-lg bg-sky-500 px-4 py-2 text-sm text-white hover:bg-sky-600">Twitter</button>
                    <button className="rounded-lg bg-blue-700 px-4 py-2 text-sm text-white hover:bg-blue-800">LinkedIn</button>
                    <button className="rounded-lg bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600">WhatsApp</button>
                  </div>
                </div>
                <Link href="/blog">
                  <Button variant="outline">← Back to Blog</Button>
                </Link>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Newsletter */}
            <Card>
              <CardBody>
                <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  Subscribe to Newsletter
                </h3>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                  Get the latest posts delivered to your inbox
                </p>
                <input
                  type="email"
                  placeholder="Your email"
                  className="mb-2 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                />
                <Button size="sm" fullWidth>
                  Subscribe
                </Button>
              </CardBody>
            </Card>

            {/* Categories */}
            <Card>
              <CardBody>
                <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Categories</h3>
                <ul className="space-y-2">
                  {['Technology', 'Lifestyle', 'Business', 'Fashion', 'Health'].map((cat) => (
                    <li key={cat}>
                      <Link
                        href={`/blog?category=${cat.toLowerCase()}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                      >
                        <span>{cat}</span>
                        <span className="text-xs text-gray-400">12</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          </aside>
        </div>
      </div>

      {/* Related Posts Section */}
      {relatedPosts.length > 0 && (
        <section className="bg-gray-50 py-12 dark:bg-gray-800">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 text-2xl font-bold text-gray-900 dark:text-white">Related Articles</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPosts.map((related) => (
                <Link key={related.id} href={`/blog/${related.slug}`}>
                  <Card hover className="overflow-hidden">
                    {related.featuredImage ? (
                      <div className="aspect-video overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={related.featuredImage}
                          alt={related.title}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video flex items-center justify-center bg-gray-200 text-4xl">
                        📝
                      </div>
                    )}
                    <CardBody className="p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {related.categories && related.categories.length > 0 && <Badge variant="info" size="sm">{related.categories[0].name}</Badge>}
                        <span>{related.publishedAt ? formatDate(related.publishedAt, 'short') : 'Draft'}</span>
                      </div>
                      <h3 className="mb-2 font-medium text-gray-900 dark:text-white line-clamp-2">
                        {related.title}
                      </h3>
                      {related.excerpt && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {related.excerpt}
                        </p>
                      )}
                    </CardBody>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
