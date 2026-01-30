'use client';

import { useEffect, useState } from 'react';
import { type Review } from '@/types';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  getAdminReviews,
  approveReview,
  rejectReview,
  replyToReview,
  bulkApproveReviews,
  bulkDeleteReviews,
} from '@/lib/api/admin-reviews';

export default function AdminReviewsPage() {
  const { success, error } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [selectedReviews, setSelectedReviews] = useState<Set<string>>(new Set());
  const [replyModal, setReplyModal] = useState<{ open: boolean; reviewId: string; reply: string }>({
    open: false,
    reviewId: '',
    reply: '',
  });
  const limit = 20;

  useEffect(() => {
    const fetchReviews = async () => {
      setIsLoading(true);
      try {
        const params = { page, limit, status: filter === 'all' ? undefined : filter };
        const response = await getAdminReviews(params);
        setReviews(response.data);
        setTotalCount(response.total || 0);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReviews();
  }, [page, filter]);

  const handleApprove = async (reviewId: string) => {
    try {
      await approveReview(reviewId);
      setReviews(reviews.map((r) => (r.id === reviewId ? { ...r, status: 'approved' } : r)));
      success('Review approved');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to approve review');
    }
  };

  const handleReject = async (reviewId: string) => {
    if (!confirm('Are you sure you want to reject this review?')) return;

    try {
      await rejectReview(reviewId);
      setReviews(reviews.filter((r) => r.id !== reviewId));
      setTotalCount((c) => c - 1);
      success('Review rejected');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to reject review');
    }
  };

  const handleReply = async () => {
    try {
      const updatedReview = await replyToReview(replyModal.reviewId, replyModal.reply);
      setReviews(reviews.map((r) => (r.id === replyModal.reviewId ? updatedReview : r)));
      setReplyModal({ open: false, reviewId: '', reply: '' });
      success('Reply posted');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to post reply');
    }
  };

  const handleSelectAll = () => {
    if (selectedReviews.size === reviews.length) {
      setSelectedReviews(new Set());
    } else {
      setSelectedReviews(new Set(reviews.map((r) => r.id)));
    }
  };

  const handleSelectReview = (reviewId: string) => {
    const newSelected = new Set(selectedReviews);
    if (newSelected.has(reviewId)) {
      newSelected.delete(reviewId);
    } else {
      newSelected.add(reviewId);
    }
    setSelectedReviews(newSelected);
  };

  const handleBulkApprove = async () => {
    if (selectedReviews.size === 0) return;
    if (!confirm(`Approve ${selectedReviews.size} reviews?`)) return;

    try {
      await bulkApproveReviews(Array.from(selectedReviews));
      setReviews(reviews.map((r) => (selectedReviews.has(r.id) ? { ...r, status: 'approved' } : r)));
      setSelectedReviews(new Set());
      success(`${selectedReviews.size} reviews approved`);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to approve reviews');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedReviews.size === 0) return;
    if (!confirm(`Delete ${selectedReviews.size} reviews?`)) return;

    try {
      await bulkDeleteReviews(Array.from(selectedReviews));
      setReviews(reviews.filter((r) => !selectedReviews.has(r.id)));
      setTotalCount((c) => c - selectedReviews.size);
      setSelectedReviews(new Set());
      success(`${selectedReviews.size} reviews deleted`);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete reviews');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={`text-sm ${star <= rating ? 'text-amber-400' : 'text-gray-300'}`}>★</span>
        ))}
      </div>
    );
  };

  const totalPages = Math.ceil(totalCount / limit);
  const pendingCount = reviews.filter((r) => r.status === 'pending').length;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reviews Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {pendingCount} reviews pending approval
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setFilter('pending')}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            filter === 'pending'
              ? 'bg-amber-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          Pending {pendingCount > 0 && `(${pendingCount})`}
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            filter === 'approved'
              ? 'bg-green-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          All
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedReviews.size > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
          <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
            {selectedReviews.size} selected
          </span>
          <Button size="sm" onClick={handleBulkApprove}>
            Approve All
          </Button>
          <Button size="sm" variant="danger" onClick={handleBulkDelete}>
            Delete All
          </Button>
          <button
            onClick={() => setSelectedReviews(new Set())}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400"
          >
            Clear selection
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : reviews.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center text-gray-500 dark:text-gray-400">
            No reviews found.
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <input
              type="checkbox"
              checked={selectedReviews.size === reviews.length}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>Select All</span>
          </div>

          {/* Review Cards */}
          {reviews.map((review) => (
            <Card key={review.id} className={selectedReviews.has(review.id) ? 'border-primary' : ''}>
              <CardBody>
                <div className="flex gap-4">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedReviews.has(review.id)}
                    onChange={() => handleSelectReview(review.id)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />

                  {/* Review Content */}
                  <div className="flex-1">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-white">
                          {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {review.user?.name || 'Anonymous'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {renderStars(review.rating)}
                        {review.status === 'pending' && <Badge variant="warning">Pending</Badge>}
                        {review.status === 'approved' && <Badge variant="success">Approved</Badge>}
                      </div>
                    </div>

                    {/* Product Info */}
                    {review.product && (
                      <div className="mb-3 flex items-center gap-3 rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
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

                    {/* Review Content */}
                    {review.title && (
                      <h4 className="mb-1 font-semibold text-gray-900 dark:text-white">{review.title}</h4>
                    )}
                    <p className="mb-3 text-gray-600 dark:text-gray-400">{review.comment}</p>

                    {/* Admin Reply */}
                    {review.adminReply && (
                      <div className="mb-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                        <p className="mb-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                          Your Reply:
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{review.adminReply}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      {review.status === 'pending' && (
                        <>
                          <Button size="sm" onClick={() => handleApprove(review.id)}>
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setReplyModal({ open: true, reviewId: review.id, reply: review.adminReply || '' })}
                          >
                            Reply
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleReject(review.id)}>
                            Reject
                          </Button>
                        </>
                      )}
                      {review.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setReplyModal({ open: true, reviewId: review.id, reply: review.adminReply || '' })}
                        >
                          {review.adminReply ? 'Edit Reply' : 'Reply'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, totalCount)} of {totalCount}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      <Modal
        isOpen={replyModal.open}
        onClose={() => setReplyModal({ open: false, reviewId: '', reply: '' })}
        title="Reply to Review"
      >
        <div className="space-y-4">
          <Textarea
            label="Your Reply"
            placeholder="Write a response to this review..."
            rows={4}
            value={replyModal.reply}
            onChange={(e) => setReplyModal({ ...replyModal, reply: e.target.value })}
          />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setReplyModal({ open: false, reviewId: '', reply: '' })}>
              Cancel
            </Button>
            <Button onClick={handleReply} disabled={!replyModal.reply.trim()}>
              Post Reply
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
