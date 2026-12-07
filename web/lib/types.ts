/** Veritabanı satır tipleri (Supabase şemasından türetilmiş). */

export type StoreStatus = "pending" | "active" | "suspended";
export type ProductStatus = "draft" | "active" | "archived";
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type ProfileRole = "customer" | "admin";
export type ReportStatus = "open" | "reviewing" | "resolved" | "rejected";

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  role?: ProfileRole;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  status: StoreStatus;
  contact_email?: string | null;
  contact_phone?: string | null;
  address?: string | null;
  city?: string | null;
  review_note?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ProductImage {
  id?: string;
  storage_path: string;
  alt_text?: string | null;
  position?: number;
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  status: ProductStatus;
  is_featured?: boolean;
  attributes?: Record<string, string> | null;
  created_at: string;
  updated_at?: string;
}

export interface ProductWithRelations extends Product {
  product_images: ProductImage[] | null;
  stores: { name: string; slug: string; status: StoreStatus } | null;
  categories: { name: string; slug: string } | null;
}

export interface StoreWithStats extends Store {
  product_count?: number;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  shipping_amount: number;
  total: number;
  shipping_address: Record<string, unknown>;
  payment_status: PaymentStatus;
  payment_method: string | null;
  created_at: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  store_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  created_at: string;
}

export interface OrderItemWithOrder extends OrderItem {
  orders: Pick<Order, "order_number" | "status" | "created_at" | "total"> | null;
}

export interface Address {
  id: string;
  user_id: string;
  title: string;
  full_name: string;
  phone: string;
  city: string;
  district: string;
  address_line: string;
  postal_code: string | null;
  is_default: boolean;
  created_at?: string;
}

export interface FavoriteRow {
  product_id: string;
  created_at: string;
  products: ProductWithRelations | null;
}

export interface StoreImage {
  id: string;
  store_id: string;
  storage_path: string;
  position: number;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string | null;
  target_type: "product" | "store" | "order" | "user";
  target_id: string | null;
  reason: string;
  message: string | null;
  status: ReportStatus;
  created_at: string;
}

export interface PlatformSetting {
  key: string;
  value: string | null;
  updated_at?: string;
}

export type SortOption = "yeni" | "fiyat-artan" | "fiyat-azalan" | "populer";
