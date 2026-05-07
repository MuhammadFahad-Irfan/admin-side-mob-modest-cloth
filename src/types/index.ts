/**
 * Type definitions for the ModestWear API.
 *
 * These mirror the contract from the backend API integration guide.
 * Keep in sync if the backend schema changes.
 */

export type Category =
  | 'Child'
  | 'Women'
  | 'Islamic'
  | 'Jewellery'
  | 'Shoes'
  | 'Bags';

export type ProductType =
  | 'abaya'
  | 'frock'
  | 'set'
  | 'hijab'
  | 'cap'
  | 'jewellery'
  | 'shoes'
  | 'bag'
  | 'other';

export type Occasion =
  | 'daily'
  | 'wedding'
  | 'eid'
  | 'prayer'
  | 'school'
  | 'gift'
  | 'travel';

export type SuitableFor = 'women' | 'kids';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'easypaisa' | 'cod';

export interface IReview {
  _id?: string;
  name: string;
  comment: string;
  rating: number;
  createdAt: string;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  /** YouTube URL — used by the website to embed a product video. */
  videoUrl?: string;
  category: Category;
  productType?: ProductType;
  occasions: Occasion[];
  tags: string[];
  suitableFor: SuitableFor[];
  ageGroup: string[];
  matchingItems: string[];
  stock: number;
  averageRating: number;
  numReviews: number;
  isFeatured: boolean;
  slug?: string;
  reviews?: IReview[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: Category;
  images: string[];
  videoUrl?: string;
  productType?: ProductType;
  occasions: Occasion[];
  tags: string[];
  suitableFor: SuitableFor[];
  ageGroup: string[];
  matchingItems: string[];
  isFeatured: boolean;
}

export interface IOrderProduct {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  products: IOrderProduct[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transactionId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedProducts {
  products: IProduct[];
  pagination: PaginatedResult<IProduct>;
}

export interface PaginatedOrders {
  orders: IOrder[];
  pagination: PaginatedResult<IOrder>;
}

export interface ApiErrorShape {
  message: string;
  errors?: Record<string, string>;
  status?: number;
}
