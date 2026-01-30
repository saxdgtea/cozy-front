'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/toast';
import { submitReview } from '@/lib/api/reviews';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { type Product } from '@/types';

interface ReviewFormProps {
  product: Product;
  onSuccess?: () => void;
}

export function ReviewForm({ product, onSuccess }: ReviewFormProps) {
  const { isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    comment: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      error('Please select a rating');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitReview({
        productId: product.id,
        rating,
        title: formData.title,
        comment: formData.comment,
      });

      success('Review submitted! It will be visible after admin approval.');
      setRating(0);
      setFormData({ title: '', comment: '' });
      setIsOpen(false);
      onSuccess?.();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenModal = () => {
    if (!isAuthenticated) {
      error('Please sign in to write a review');
      return;
    }
    setIsOpen(true);
  };

  return (
    <>
      <Button onClick={handleOpenModal} variant="outline">
        Write a Review
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Write a Review"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Info */}
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
            {product.images?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[0]} alt={product.name} className="h-12 w-12 rounded object-cover" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded bg-gray-200 text-gray-400">
                📦
              </div>
            )}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Your review will be published after admin approval</p>
            </div>
          </div>

          {/* Star Rating */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Your Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="text-2xl transition-colors"
                >
                  <span className={`${star <= (hoverRating || rating) ? 'text-amber-400' : 'text-gray-300'}`}>
                    ★
                  </span>
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                {rating > 0 ? `${rating} star${rating > 1 ? 's' : ''}` : 'Select a rating'}
              </span>
            </div>
          </div>

          {/* Review Title */}
          <Input
            label="Review Title"
            placeholder="Summarize your experience"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          {/* Review Comment */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Your Review <span className="text-red-500">*</span>
            </label>
            <textarea
              placeholder="Tell us about your experience with this product..."
              rows={5}
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting || rating === 0}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
