'use client';

import { useEffect, useState } from 'react';
import { type Product } from '@/types';
import { type Review } from '@/types';
import { getProductReviews } from '@/lib/api/reviews';
import { ReviewCard } from './ReviewCard';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';

interface ReviewListProps {
  product: Product;
  userReview?: Review;
  onEditReview?: (review: Review) => void;
}

export function ReviewList({ product, userReview, onEditReview }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [filter, setFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all');
  const limit = 5;

  useEffect(() => {
    const fetchReviews = async () => {
      setIsLoading(true);
      try {
        const params: any = { page, limit };
        if (filter !== 'all') {
          params.rating = parseInt(filter);
        }
        const response = await getProductReviews(product.slug, params);
        // Only show approved reviews
        setReviews(response.data.filter((r: Review) => r.status === 'approved'));
        setTotalCount(response.total);
      } catch (error) {
        console.error('Failed to fetch reviews:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [product.slug, page, filter]);

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const ratingCounts = {
    5: reviews.filter((r) => r.rating === 5).length,
    4: reviews.filter((r) => r.rating === 4).length,
    3: reviews.filter((r) => r.rating === 3).length,
    2: reviews.filter((r) => r.rating === 2).length,
    1: reviews.filter((r) => r.rating === 1).length,
  };

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Average Rating */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-gray-900 dark:text-white">{averageRating}</p>
              <div className="flex justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`text-lg ${star <= parseFloat(averageRating) ? 'text-amber-400' : 'text-gray-300'}`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Based on {totalCount} reviews
              </p>
            </div>
          </div>

          {/* Rating Breakdown */}
          <div className="flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingCounts[star as keyof typeof ratingCounts];
              const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="w-8 text-gray-600 dark:text-gray-400">{star} ★</span>
                  <div className="flex-1 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-amber-400"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-gray-600 dark:text-gray-400">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">Filter by:</span>
        {(['all', '5', '4', '3', '2', '1'] as const).map((rating) => (
          <button
            key={rating}
            onClick={() => {
              setFilter(rating);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 text-sm transition-colors ${
              filter === rating
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            {rating === 'all' ? 'All' : `${rating} Stars`}
          </button>
        ))}
      </div>

      {/* User's Pending Review Notice */}
      {userReview && userReview.status === 'pending' && (
        <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
          <div className="flex items-start gap-3">
            <svg className="h-5 w-5 flex-shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">Review Awaiting Approval</p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Your review has been submitted and is pending admin approval. It will be visible once approved.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Reviews */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Spinner size="md" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-8 text-center text-gray-500 dark:text-gray-400">
          <p>No reviews yet. Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-gray-700"
          >
            Previous
          </button>
          <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-gray-700"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
