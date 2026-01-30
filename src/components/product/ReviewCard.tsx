'use client';

import { formatDistanceToNow } from 'date-fns';
import { type Review } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ReviewCardProps {
  review: Review;
  showProductInfo?: boolean;
  canEdit?: boolean;
  onEdit?: (review: Review) => void;
  onDelete?: (reviewId: string) => void;
  onHelpful?: (reviewId: string) => void;
}

export function ReviewCard({
  review,
  showProductInfo = false,
  canEdit = false,
  onEdit,
  onDelete,
  onHelpful,
}: ReviewCardProps) {
  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-sm ${star <= rating ? 'text-amber-400' : 'text-gray-300'}`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const getStatusBadge = () => {
    if (review.status === 'pending') {
      return <Badge variant="warning" size="sm">Pending Approval</Badge>;
    }
    if (review.status === 'rejected') {
      return <Badge variant="error" size="sm">Rejected</Badge>;
    }
    return null;
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-white">
            {review.user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {review.user?.name || 'Anonymous'}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              {renderStars(review.rating)}
              <span>•</span>
              <span>
                {review.createdAt
                  ? formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })
                  : ''}
              </span>
            </div>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Product Info (if applicable) */}
      {showProductInfo && review.product && (
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
          {review.product.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={review.product.images[0]}
              alt={review.product.name}
              className="h-10 w-10 rounded object-cover"
            />
          ) : null}
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {review.product.name}
          </span>
        </div>
      )}

      {/* Review Title */}
      {review.title && (
        <h4 className="mb-1 font-semibold text-gray-900 dark:text-white">{review.title}</h4>
      )}

      {/* Review Comment */}
      <p className="mb-3 text-gray-600 dark:text-gray-400">{review.comment}</p>

      {/* Admin Reply */}
      {review.adminReply && (
        <div className="mb-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
          <p className="mb-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
            Seller Response:
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300">{review.adminReply}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-3 dark:border-gray-700">
        {review.status === 'approved' && onHelpful && (
          <button
            onClick={() => onHelpful(review.id)}
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary dark:text-gray-400"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
            </svg>
            Helpful ({review.helpfulCount || 0})
          </button>
        )}

        {canEdit && review.status === 'approved' && (
          <>
            <button
              onClick={() => onEdit?.(review)}
              className="text-sm text-gray-600 hover:text-primary dark:text-gray-400"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete?.(review.id)}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Delete
            </button>
          </>
        )}

        {canEdit && review.status === 'pending' && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Waiting for admin approval...
          </span>
        )}
      </div>

      {/* Verified Purchase Badge */}
      {review.verifiedPurchase && (
        <div className="mt-2 inline-flex items-center gap-1 text-xs text-green-600">
          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Verified Purchase
        </div>
      )}
    </div>
  );
}
