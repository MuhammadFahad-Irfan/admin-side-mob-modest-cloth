/**
 * Service layer — typed wrappers around each backend endpoint.
 *
 * Reference: API integration guide (see project README).
 */

import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './api';
import type {
  IProduct,
  IOrder,
  ProductInput,
  OrderStatus,
  PaymentStatus,
  PaginatedProducts,
  PaginatedOrders,
  Category,
} from '@/types';

// -----------------------------------------------------------------------------
// Auth
// -----------------------------------------------------------------------------

export interface LoginResponse {
  email: string;
  token: string;
}

export const authService = {
  login: (email: string, password: string) =>
    apiPost<LoginResponse>('/admin/login', { email, password }),

  logout: () => apiPost<null>('/admin/logout'),
};

// -----------------------------------------------------------------------------
// Products
// -----------------------------------------------------------------------------

export interface ListProductsParams {
  search?: string;
  category?: Category;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'featured';
  featured?: boolean;
  page?: number;
  limit?: number;
}

function buildQuery(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export interface BulkDeleteResult {
  results: { id: string; status: 'deleted' | 'not_found' | 'error'; message?: string }[];
  deleted: number;
  failed: number;
}

export const productService = {
  list: (params: ListProductsParams = {}) =>
    apiGet<PaginatedProducts>(`/products${buildQuery(params as any)}`),

  get: (id: string) => apiGet<IProduct>(`/products/${id}`),

  create: (data: ProductInput) => apiPost<IProduct>('/products', data),

  update: (id: string, data: Partial<ProductInput>) =>
    apiPut<IProduct>(`/products/${id}`, data),

  remove: (id: string) => apiDelete<null>(`/products/${id}`),

  removeMany: (ids: string[]) => apiDelete<BulkDeleteResult>('/products', { ids }),
};

// -----------------------------------------------------------------------------
// Orders
// -----------------------------------------------------------------------------

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

export interface UpdateOrderInput {
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
  notes?: string;
}

export const orderService = {
  list: (params: ListOrdersParams = {}) =>
    apiGet<PaginatedOrders>(`/orders${buildQuery(params as any)}`),

  get: (id: string) => apiGet<IOrder>(`/orders/${id}`),

  /** Look up an order by its human-readable orderNumber (not _id). */
  lookupByOrderNumber: (orderNumber: string) =>
    apiGet<IOrder>(`/orders/by-number/${encodeURIComponent(orderNumber.trim())}`),

  update: (id: string, data: UpdateOrderInput) =>
    apiPatch<IOrder>(`/orders/${id}`, data),
};

// -----------------------------------------------------------------------------
// Image upload
// -----------------------------------------------------------------------------

export const uploadService = {
  /**
   * Upload one image to /api/admin/upload.
   * `dataUrl` must be a "data:image/...;base64,..." string.
   * Backend returns the hosted Cloudinary URL.
   */
  uploadImage: (dataUrl: string) =>
    apiPost<{ url: string }>('/admin/upload', { image: dataUrl }),
};
