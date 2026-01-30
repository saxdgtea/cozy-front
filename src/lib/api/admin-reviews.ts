import { apiClient } from '@/lib/api-client';
import { type Review } from '@/types';

export interface AdminReviewsResponse {
  data: Review[];
  total: number;
  page?: number;
  limit?: number;
}

export async function getAdminReviews(params?: {
  page?: number;
  limit?: number;
  status?: 'pending' | 'approved' | 'all';
}): Promise<AdminReviewsResponse> {
  return apiClient.get<AdminReviewsResponse>('/admin/reviews', { params });
}

export async function approveReview(id: string): Promise<Review> {
  return apiClient.put<Review>(`/admin/reviews/${id}/approve`, {});
}

export async function rejectReview(id: string): Promise<{ message: string }> {
  return apiClient.delete<{ message: string }>(`/admin/reviews/${id}`);
}

export async function replyToReview(id: string, reply: string): Promise<Review> {
  return apiClient.post<Review>(`/admin/reviews/${id}/reply`, { reply });
}

export async function bulkApproveReviews(ids: string[]) {
  return apiClient.post<{ message: string }>('/admin/reviews/bulk-approve', { ids });
}

export async function bulkDeleteReviews(ids: string[]) {
  return apiClient.post<{ message: string }>('/admin/reviews/bulk-delete', { ids });
}
