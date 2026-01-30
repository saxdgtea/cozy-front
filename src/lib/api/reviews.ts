import { apiClient } from '@/lib/api-client';
import { type Review } from '@/types';

export async function getProductReviews(productSlug: string, params?: { page?: number; limit?: number }) {
  return apiClient.get<{ data: Review[]; total: number }>(`/products/${productSlug}/reviews`, { params });
}

export async function submitReview(data: {
  productId: string;
  rating: number;
  title: string;
  comment: string;
}) {
  return apiClient.post<{ data: Review }>('/reviews', data);
}

export async function getMyReviews(params?: { page?: number; limit?: number }) {
  return apiClient.get<{ data: Review[]; total: number }>('/reviews/my-reviews', { params });
}

export async function updateReview(id: string, data: { rating?: number; title?: string; comment?: string }) {
  return apiClient.put<{ data: Review }>(`/reviews/${id}`, data);
}

export async function deleteReview(id: string) {
  return apiClient.delete<{ message: string }>(`/reviews/${id}`);
}

export async function markReviewHelpful(id: string) {
  return apiClient.post<{ message: string }>(`/reviews/${id}/helpful`, {});
}
