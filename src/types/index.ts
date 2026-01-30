// ============================================================
// USER & AUTH TYPES
// ============================================================

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  emailVerified: boolean;
  active: boolean;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}

// ============================================================
// PRODUCT TYPES
// ============================================================

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  salePrice?: number;
  sku?: string;
  barcode?: string;
  stock: number;
  lowStock: number;
  weight?: number;
  dimensions?: string;
  images: string[];
  thumbnail?: string;
  categoryId: string;
  category?: Category;
  featured: boolean;
  active: boolean;
  taxable: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  viewCount: number;
  purchaseCount: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parentId?: string;
  order: number;
  active: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  children?: Category[];
  parent?: Category;
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
  children: number;
  };
}

// ============================================================
// ORDER TYPES
// ============================================================

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type PaymentMethod = 'MPESA' | 'CASH_ON_DELIVERY' | 'BANK_TRANSFER' | 'CARD';

export interface Address {
  county: string;
  town: string;
  street: string;
  building?: string;
  apartment?: string;
  landmark?: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  county: string;
  town: string;
  street: string;
  building?: string;
  apartment?: string;
  landmark?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user?: User;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  mpesaReceipt?: string;
  mpesaPhone?: string;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  shippingAddress: Address;
  billingAddress?: Address;
  trackingNumber?: string;
  carrier?: string;
  couponId?: string;
  couponCode?: string;
  discountAmount?: number;
  customerNote?: string;
  adminNote?: string;
  confirmedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  sku?: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface MpesaCallback {
  id: string;
  orderId: string;
  merchantRequestId: string;
  checkoutRequestID: string;
  resultCode: number;
  resultDesc: string;
  amount: number;
  receiptNumber?: string;
  phone: string;
  transactionDate?: string;
  rawPayload: unknown;
  createdAt: string;
}

// ============================================================
// CART & WISHLIST TYPES
// ============================================================

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  color?: string;
  size?: string;
}

export interface WishlistItem {
  productId: string;
  product: Product;
  addedAt: string;
}

// ============================================================
// REVIEW TYPES
// ============================================================

export interface Review {
  id: string;
  productId: string;
  userId: string;
  user?: User;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  adminReply?: string;
  replyCreatedAt?: string;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
  product?: Product;
  images?: string[];
}

// ============================================================
// COUPON TYPES
// ============================================================

export type CouponType = 'PERCENTAGE' | 'FIXED' | 'FREESHIP';

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usageCount: number;
  perUserLimit?: number;
  startDate: string;
  endDate: string;
  active: boolean;
  applicableCategories: string[];
  applicableProducts?: string[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// BLOG TYPES
// ============================================================

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  authorId: string;
  author?: User;
  published: boolean;
  publishedAt?: string;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  viewCount: number;
  categories?: BlogCategory[];
  tags?: BlogTag[];
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}

// ============================================================
// FORM TYPES
// ============================================================

export interface CheckoutFormData {
  email: string;
  phone: string;
  shippingAddress: Address;
  billingAddress?: Address;
  saveAddress?: boolean;
  billingSameAsShipping?: boolean;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  termsAccepted: boolean;
}

export interface ReviewFormData {
  rating: number;
  title?: string;
  comment: string;
}

// ============================================================
// UI STATE TYPES
// ============================================================

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

export type ViewMode = 'grid' | 'list';

export interface FilterState {
  categories?: string[];
  priceRange?: [number, number];
  colors?: string[];
  sizes?: string[];
  inStock?: boolean;
  search?: string;
  sortBy?: string;
}

export interface ProductFilters extends FilterState {
  page?: number;
  limit?: number;
}
