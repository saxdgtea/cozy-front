import axios, { type AxiosError } from 'axios';
import { toast } from '@/components/ui/toast';
import type { ApiError } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh and errors
apiClient.interceptors.response.use(
  (response) => response,
  function (error: unknown) {
    const err = error as AxiosError & { config?: { _retry?: boolean; headers?: { Authorization?: string } } };

    const originalRequest = err.config;

    // If 401 and not already retrying, try to refresh token
    if (err.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      return refreshAccessToken()
        .then((newToken) => {
          // Store new token and retry original request
          storeAccessToken(newToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return apiClient(originalRequest);
        })
        .catch((refreshError) => {
          // Refresh failed - logout user
          clearAuthTokens();
          window.location.href = '/signin';
          return Promise.reject(refreshError);
        });
    }

    // Handle other errors
    const errorMessage = (err.response?.data as { message?: string })?.message || err.message || 'An error occurred';
    toast.error(errorMessage);

    return Promise.reject(error);
  }
);

// ============================================================
// TOKEN MANAGEMENT
// ============================================================

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function storeAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function storeRefreshToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearAuthTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function refreshAccessToken(): Promise<string> {
  const response = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
  return response.data.accessToken;
}

// ============================================================
// API WRAPPERS
// ============================================================

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const response = await apiClient.get<T>(url, { params });
  return response.data;
}

export async function post<T>(url: string, data?: unknown): Promise<T> {
  const response = await apiClient.post<T>(url, data);
  return response.data;
}

export async function put<T>(url: string, data?: unknown): Promise<T> {
  const response = await apiClient.put<T>(url, data);
  return response.data;
}

export async function del<T>(url: string): Promise<T> {
  const response = await apiClient.delete<T>(url);
  return response.data;
}

// ============================================================
// ERROR HANDLER
// ============================================================

export function handleApiError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    throw apiError;
  }
  throw { success: false, message: 'An unexpected error occurred' };
}

// Export the api client for custom requests
export { apiClient };
