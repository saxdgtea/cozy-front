# Unimplemented APIs - Implementation Plan

## Overview
This document outlines all backend APIs that are NOT yet implemented in the frontend, organized by priority and feature area.

---

## PRIORITY 1: Essential Customer Features (High Impact)

### 1. Product Reviews & Ratings

**Backend Endpoints:**
- `GET /api/v1/products/:slug/reviews` - Get product reviews
- `POST /api/v1/reviews` - Submit review
- `GET /api/v1/reviews/my-reviews` - Get user's reviews
- `PUT /api/v1/reviews/:id` - Update review
- `DELETE /api/v1/reviews/:id` - Delete review

**Frontend Implementation Needed:**
1. **Product Detail Page** (`/product/[slug]/page.tsx`)
   - Add reviews section below product details
   - Display average rating and review count
   - List reviews with pagination
   - "Write a Review" button/modal

2. **Create Review Component** (`src/components/product/ReviewList.tsx`)
   - Star rating display
   - Review cards with user, date, comment
   - Helpful vote button
   - Filter by rating

3. **Create Review Form Component** (`src/components/product/ReviewForm.tsx`)
   - Star rating input (1-5)
   - Review title
   - Review comment
   - Submit/Update/Delete actions

4. **My Reviews Page** (`/dashboard/reviews/page.tsx`)
   - List all user's reviews
   - Edit/Delete options

---

### 2. Checkout - M-Pesa Payment Integration

**Backend Endpoints:**
- `POST /api/v1/payment/mpesa/initiate` - Initiate STK Push
- `GET /api/v1/payment/mpesa/query/:checkoutRequestId` - Query payment status
- `GET /api/v1/payment/methods` - Get available payment methods

**Frontend Implementation Needed:**
1. **Update Checkout Page** (`/checkout/page.tsx`)
   - Add M-Pesa phone number input
   - Initiate STK Push on form submit
   - Show pending payment state
   - Poll for payment status
   - Redirect to order confirmation on success

2. **Create Payment Status Component** (`src/components/checkout/PaymentStatus.tsx`)
   - Loading spinner during STK push
   - Success/error messages
   - Retry option

3. **Create M-Pesa Hook** (`src/hooks/useMpesaPayment.ts`)
   - Handle STK Push initiation
   - Poll payment status
   - Manage payment state

---

### 3. Coupon/Discount Codes

**Backend Endpoints:**
- `POST /api/v1/coupons/validate` - Validate coupon
- `POST /api/v1/coupons/apply` - Apply coupon
- `GET /api/v1/coupons/available` - Get available coupons

**Frontend Implementation Needed:**
1. **Cart Page** (`/cart/page.tsx`)
   - Add "Apply Coupon" section
   - Input field for coupon code
   - Apply/Remove button
   - Display discount amount

2. **Checkout Page** (`/checkout/page.tsx`)
   - Same coupon functionality as cart
   - Persist coupon from cart

3. **Update CartContext** (`src/contexts/CartContext.tsx`)
   - Add `appliedCoupon` state
   - Add `applyCoupon()` function
   - Add `removeCoupon()` function
   - Calculate discount in total

---

## PRIORITY 2: User Profile Management (Medium Impact)

### 4. User Profile & Settings

**Backend Endpoints:**
- `GET /api/v1/profile` - Get profile
- `PUT /api/v1/profile` - Update profile
- `PUT /api/v1/profile/password` - Change password

**Frontend Implementation Needed:**
1. **Update Settings Page** (`/dashboard/settings/page.tsx`)
   - Name, email, phone fields
   - Save profile button
   - Change password section

2. **Create Profile Form Component** (`src/components/dashboard/ProfileForm.tsx`)
   - Form validation with React Hook Form
   - Success/error handling

---

### 5. Address Management

**Backend Endpoints:**
- `GET /api/v1/profile/addresses` - List addresses
- `POST /api/v1/profile/addresses` - Add address
- `PUT /api/v1/profile/addresses/:id` - Update address
- `DELETE /api/v1/profile/addresses/:id` - Delete address
- `PUT /api/v1/profile/addresses/:id/default` - Set default

**Frontend Implementation Needed:**
1. **Create Addresses Page** (`/dashboard/addresses/page.tsx`)
   - List all addresses
   - Add/Edit address modal
   - Set default address
   - Delete address

2. **Create Address Form Component** (`src/components/dashboard/AddressForm.tsx`)
   - Fields: name, phone, address, city, state, postalCode, country
   - Default address checkbox

3. **Update Checkout Page** (`/checkout/page.tsx`)
   - Allow selecting saved address
   - Option to add new address

---

## PRIORITY 3: Admin Features (High Business Value)

### 6. Admin - Category Management

**Backend Endpoints:**
- `GET /api/v1/admin/categories` - List categories
- `POST /api/v1/admin/categories` - Create category
- `PUT /api/v1/admin/categories/:id` - Update category
- `DELETE /api/v1/admin/categories/:id` - Delete category

**Frontend Implementation Needed:**
1. **Create Admin Categories Page** (`/admin/categories/page.tsx`)
   - Table listing all categories
   - Add/Edit category buttons
   - Delete with confirmation
   - Image upload support

2. **Create Category Form** (`/admin/categories/new/page.tsx`)
   - Name, slug, description
   - Parent category selection
   - Image upload (Cloudinary)
   - Active toggle

3. **Update Category Edit Page** (`/admin/categories/[id]/edit/page.tsx`)
   - Pre-populated form
   - Save changes

---

### 7. Admin - Order Management

**Backend Endpoints:**
- `GET /api/v1/admin/orders` - List all orders
- `GET /api/v1/admin/orders/:id` - Order details
- `PUT /api/v1/admin/orders/:id/status` - Update status
- `PUT /api/v1/admin/orders/:id/payment-status` - Update payment
- `POST /api/v1/admin/orders/:id/note` - Add note

**Frontend Implementation Needed:**
1. **Create Admin Orders Page** (`/admin/orders/page.tsx`)
   - Orders table with filters
   - Search by order number/customer
   - Status badges
   - Date range filter

2. **Create Order Detail Page** (`/admin/orders/[id]/page.tsx`)
   - Full order information
   - Customer details
   - Items list
   - Status dropdown (pending, processing, shipped, delivered, cancelled)
   - Payment status update
   - Add order notes
   - Tracking info input

---

### 8. Admin - Customer Management

**Backend Endpoints:**
- `GET /api/v1/admin/customers` - List customers
- `GET /api/v1/admin/customers/:id` - Customer details
- `PUT /api/v1/admin/customers/:id` - Update customer
- `GET /api/v1/admin/customers/:id/orders` - Customer orders
- `POST /api/v1/admin/customers/:id/reset-password` - Reset password

**Frontend Implementation Needed:**
1. **Create Admin Customers Page** (`/admin/customers/page.tsx`)
   - Customer table with search
   - Filter by registration date
   - Total spent column

2. **Create Customer Detail Page** (`/admin/customers/[id]/page.tsx`)
   - Profile information
   - Order history
   - Edit customer details
   - Reset password button

---

### 9. Admin - Coupon Management

**Backend Endpoints:**
- `GET /api/v1/admin/coupons` - List coupons
- `POST /api/v1/admin/coupons` - Create coupon
- `PUT /api/v1/admin/coupons/:id` - Update coupon
- `DELETE /api/v1/admin/coupons/:id` - Delete coupon

**Frontend Implementation Needed:**
1. **Create Admin Coupons Page** (`/admin/coupons/page.tsx`)
   - Coupons table
   - Status (active/expired)
   - Usage count

2. **Create Coupon Form** (`/admin/coupons/new/page.tsx`)
   - Code, discount type, amount
   - Min order amount
   - Max uses
   - Expiry date
   - Active toggle

---

### 10. Admin - Review Management

**Backend Endpoints:**
- `GET /api/v1/admin/reviews` - List reviews
- `PUT /api/v1/admin/reviews/:id/approve` - Approve
- `POST /api/v1/admin/reviews/:id/reply` - Reply
- `DELETE /api/v1/admin/reviews/:id` - Delete

**Frontend Implementation Needed:**
1. **Create Admin Reviews Page** (`/admin/reviews/page.tsx`)
   - Reviews table with filters
   - Approve/Reject buttons
   - Reply to review
   - Bulk actions

---

### 11. Admin - Settings

**Backend Endpoints:**
- `GET /api/v1/admin/settings/general` - General settings
- `PUT /api/v1/admin/settings/general` - Update
- `GET /api/v1/admin/settings/payment` - Payment settings
- `GET /api/v1/admin/settings/shipping` - Shipping settings

**Frontend Implementation Needed:**
1. **Create Admin Settings Page** (`/admin/settings/page.tsx`)
   - Tabs: General, Payment, Shipping, Email, SEO
   - Forms for each section
   - Save changes

---

## PRIORITY 4: Nice to Have Features

### 12. Enhanced Product Display

**Backend Endpoints:**
- `GET /api/v1/products/:slug/related` - Related products
- `GET /api/v1/products/search` - Product search

**Frontend Implementation Needed:**
1. **Product Detail Page** - Add related products section
2. **Header Search** - Implement autocomplete search
3. **Search Results Page** (`/search/page.tsx`)

---

### 13. Category Tree Navigation

**Backend Endpoint:**
- `GET /api/v1/categories/tree` - Category hierarchy

**Frontend Implementation Needed:**
1. **Header** - Add mega menu with category tree
2. **Shop Sidebar** - Tree view of categories

---

### 14. Order Tracking

**Backend Endpoints:**
- `GET /api/v1/orders/:orderNumber` - Order details
- Frontend has this, add tracking display

**Frontend Implementation Needed:**
1. **Order Detail Page** (`/dashboard/orders/[orderNumber]/page.tsx`)
   - Order status timeline
   - Tracking information
   - Progress bar

---

### 15. Email Verification Flow

**Backend Endpoints:**
- `GET /api/v1/auth/verify-email` - Verify email
- `POST /api/v1/auth/resend-verification` - Resend

**Frontend Implementation Needed:**
1. **Verification Page** (`/verify-email/page.tsx`)
   - After registration redirect
   - Resend email button
   - Success message

---

### 16. Password Reset Flow

**Backend Endpoints:**
- `POST /api/v1/auth/forgot-password` - Request reset
- `POST /api/v1/auth/reset-password` - Reset password

**Frontend Implementation Needed:**
1. **Forgot Password Page** (`/forgot-password/page.tsx`)
   - Email input
   - Send link button

2. **Reset Password Page** (`/reset-password/page.tsx`)
   - New password input
   - Confirm password
   - Submit button

---

### 17. Admin Reports

**Backend Endpoints:**
- `GET /api/v1/admin/reports/sales` - Sales report
- `GET /api/v1/admin/reports/products` - Products report
- `GET /api/v1/admin/reports/export` - Export

**Frontend Implementation Needed:**
1. **Admin Reports Page** (`/admin/reports/page.tsx`)
   - Date range picker
   - Sales charts
   - Top products table
   - Export buttons

---

### 18. Admin Analytics Dashboard

**Backend Endpoints:**
- `GET /api/v1/admin/dashboard/analytics` - Analytics data
- `GET /api/v1/admin/dashboard/recent-orders` - Recent orders
- `GET /api/v1/admin/dashboard/best-sellers` - Best sellers
- `GET /api/v1/admin/dashboard/top-customers` - Top customers

**Frontend Implementation Needed:**
1. **Update Admin Dashboard** (`/admin/page.tsx`)
   - Add charts (sales over time)
   - Recent orders widget
   - Best sellers widget
   - Top customers widget

---

## Implementation Order Recommendation

### Phase 1: Core Customer Experience (Week 1-2)
1. Product Reviews & Ratings
2. M-Pesa Payment Integration
3. Coupon/Discount Codes
4. Password Reset Flow

### Phase 2: User Account Features (Week 2-3)
5. User Profile & Settings
6. Address Management
7. Order Detail & Tracking
8. Enhanced Product Display (Related Products, Search)

### Phase 3: Admin Essentials (Week 3-4)
9. Admin Category Management
10. Admin Order Management
11. Admin Customer Management
12. Admin Coupon Management
13. Admin Review Management

### Phase 4: Advanced Features (Week 4-5)
14. Admin Settings
15. Admin Reports & Analytics
16. Category Tree Navigation
17. Email Verification Flow

---

## Shared Components to Create

1. **`src/components/admin/DataTable.tsx`** - Reusable admin table
2. **`src/components/admin/FilterBar.tsx`** - Search and filters
3. **`src/components/admin/StatusBadge.tsx`** - Order/payment status
4. **`src/components/dashboard/AddressCard.tsx`** - Address display
5. **`src/components/product/ReviewCard.tsx`** - Review display
6. **`src/components/product/ReviewForm.tsx`** - Review input
7. **`src/components/checkout/PaymentStatus.tsx`** - Payment status
8. **`src/components/search/SearchBar.tsx`** - Autocomplete search

---

## API Service Functions to Create

Update `src/lib/api-client.ts` or create `src/lib/api/` with:

1. **`src/lib/api/reviews.ts`** - Review API calls
2. **`src/lib/api/payment.ts`** - M-Pesa API calls
3. **`src/lib/api/coupons.ts`** - Coupon API calls
4. **`src/lib/api/profile.ts`** - Profile API calls
5. **`src/lib/api/addresses.ts`** - Address API calls
6. **`src/lib/api/admin/categories.ts`** - Admin category API
7. **`src/lib/api/admin/orders.ts`** - Admin order API
8. **`src/lib/api/admin/customers.ts`** - Admin customer API
9. **`src/lib/api/admin/coupons.ts`** - Admin coupon API
10. **`src/lib/api/admin/reviews.ts`** - Admin review API
11. **`src/lib/api/admin/settings.ts`** - Admin settings API
12. **`src/lib/api/admin/reports.ts`** - Admin reports API

---

## Notes

- All implementations should follow existing patterns in the codebase
- Use React Hook Form + Zod for form validation
- Use existing UI components (Button, Input, Modal, etc.)
- Follow TypeScript best practices
- Add proper error handling and loading states
- Test with both authenticated and unauthenticated users
