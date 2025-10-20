

export enum PaymentStatus {
  Paid = 'Paid',
  Unpaid = 'Unpaid',
}

export enum ShippingMethod {
  Courier = 'Courier',
  Post = 'Post',
  NotApplicable = 'N/A',
}

export type Category = 'Dresses' | 'Clothing' | 'Handbags' | 'Accessories' | 'Skincare' | 'Makeup' | 'Other';

export interface Notification {
  id: string;
  message: string;
  timestamp: string; // ISO string
  read: boolean;
  linkTo: View;
}

export interface OrderHistoryEntry {
  status: OrderStatus;
  timestamp: string; // ISO string
}

export interface User {
  name: string;
  email: string;
  avatarUrl: string;
  lowStockThreshold: number;
  enableLowStockNotifications: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: Category;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  imageUrl: string;
  unit: string;
}

export enum OrderStatus {
  Processing = 'Processing',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number; // Selling price at the time of order
}

export interface Order {
  id: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  customerWhatsApp?: string;
  date: string; // ISO string
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingMethod: ShippingMethod;
  trackingNumber?: string;
  profit: number;
  history: OrderHistoryEntry[];
}

export type View = 
  | { page: 'dashboard' }
  | { page: 'products' }
  | { page: 'productDetail', productId: string }
  | { page: 'productForm', productId?: string }
  | { page: 'orders' }
  | { page: 'orderDetail', orderId: string }
  | { page: 'orderForm', initialProductId?: string, orderId?: string }
  | { page: 'profile' }
  | { page: 'accounting' }
  | { page: 'dailySales' }
  | { page: 'notifications' }
  | { page: 'lowStock' };

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}