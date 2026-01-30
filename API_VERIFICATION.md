# API Verification Report: Backend vs Frontend

## Summary
This document compares all backend API endpoints with frontend usage and identifies mismatches.

## Base URL Configuration
- **Backend**: `/api/v1` prefix (configurable via env)
- **Frontend Env**: `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` ✅ Correct

---

## Issues Found

### 1. Blog API Path Mismatch ❌

| Feature | Frontend Call | Backend Endpoint | Status |
|---------|---------------|------------------|--------|
| List posts | `/blog?category=` | `/api/v1/blog/posts` | ❌ Wrong |
| Get by slug | `/blog/slug/:slug` | `/api/v1/blog/posts/:slug` | ❌ Wrong |
| List categories | `/blog/categories` | `/api/v1/blog/categories` | ✅ Correct |
| Featured posts | N/A | `/api/v1/blog/posts/featured` | ⚠️ Not used |

**Fix Required**: Add `/posts` to blog API calls

### 2. Admin Dashboard Path Mismatch ❌

| Feature | Frontend Call | Backend Endpoint | Status |
|---------|---------------|------------------|--------|
| Dashboard stats | `/admin/dashboard` | `/api/v1/admin/dashboard/stats` | ❌ Wrong |

**Fix Required**: Update to `/admin/dashboard/stats`

---

## Correctly Implemented APIs ✅

### Authentication
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/auth/me` | `/api/v1/auth/me` | ✅ |
| `/auth/login` | `/api/v1/auth/login` | ✅ |
| `/auth/register` | `/api/v1/auth/register` | ✅ |
| `/auth/refresh` | `/api/v1/auth/refresh` | ✅ |

### Products
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/products` | `/api/v1/products` | ✅ |
| `/products/slug/:slug` | `/api/v1/products/:slug` | ✅ |
| `/products?featured=true` | `/api/v1/products` (filtered) | ✅ |

### Categories
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/categories` | `/api/v1/categories` | ✅ |

### Cart
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/cart` | `/api/v1/cart` | ✅ |

### Wishlist
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/wishlist` | `/api/v1/wishlist` | ✅ |
| `/wishlist/:productId` (DELETE) | `/api/v1/wishlist/:productId` | ✅ |

### Orders
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/orders` (GET) | `/api/v1/orders` | ✅ |
| `/orders` (POST) | `/api/v1/orders` | ✅ |

### Admin Products
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/admin/products` | `/api/v1/admin/products` | ✅ |
| `/admin/products/:id` (DELETE) | `/api/v1/admin/products/:id` | ✅ |

### Admin Blog
| Frontend Call | Backend Endpoint | Status |
|---------------|------------------|--------|
| `/admin/blog` | `/api/v1/admin/blog/posts` | ❌ Wrong |
| `/admin/blog/:id` (DELETE/PATCH) | `/api/v1/admin/blog/posts/:id` | ❌ Wrong |

---

## Missing Implementations ⚠️

### Reviews API (Not implemented in frontend)
- `/api/v1/reviews` - Submit review
- `/api/v1/products/:slug/reviews` - Get product reviews
- `/api/v1/reviews/my-reviews` - User's reviews

### Profile/Address API (Not implemented in frontend)
- `/api/v1/profile/addresses` - Address CRUD
- `/api/v1/profile` - Profile management

### Admin Routes (Not implemented in frontend)
- `/api/v1/admin/categories` - Category management
- `/api/v1/admin/orders` - Order management
- `/api/v1/admin/customers` - Customer management
- `/api/v1/admin/coupons` - Coupon management
- `/api/v1/admin/reviews` - Review management
- `/api/v1/admin/settings` - Settings management
- `/api/v1/admin/reports` - Reports

### Payment API (Not implemented in frontend)
- `/api/v1/payment/mpesa/initiate` - M-Pesa STK Push
- `/api/v1/payment/methods` - Payment methods

---

## Required Fixes

1. **Blog Listing Page** (`/blog/page.tsx`)
   - Change: `/blog?category=` → `/blog/posts?category=`
   - Change: `/blog` → `/blog/posts`

2. **Blog Detail Page** (`/blog/[slug]/page.tsx`)
   - Change: `/blog/slug/:slug` → `/blog/posts/:slug`
   - Change: Related posts fetch URL

3. **Admin Dashboard** (`/admin/page.tsx`)
   - Change: `/admin/dashboard` → `/admin/dashboard/stats`

4. **Admin Blog** (`/admin/blog/page.tsx`)
   - Change: `/admin/blog` → `/admin/blog/posts`
   - Change: `/admin/blog/:id` → `/admin/blog/posts/:id`
