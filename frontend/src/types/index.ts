export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  role: UserRole;
  is_active: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  gemstone_type: string;
  category_id: number;
  weight_carats: number;
  origin: string;
  color: string;
  cut: string;
  treatment: string;
  certification?: string | null;
  price_pkr: number;
  stock_quantity: number;
  is_featured: boolean;
  is_sold: boolean;
  short_description?: string | null;
  description: string;
  seo_description?: string | null;
  tags: string[];
  images: string[];
  created_at: string;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  notes?: string | null;
  payment_method: string;
  status: OrderStatus;
  total_amount_pkr: number;
  items: OrderItem[];
  created_at: string;
}

export interface RingMountingConfig {
  enabled: boolean;
  style: 'Classic Peshawar Signet' | 'Minimalist Four-Prong' | 'Hand-Engraved Bezel';
  ringSize: string;
  engraving: string;
  feePkr: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  ringMounting?: RingMountingConfig;
}

export interface AnalyticsSummary {
  total_revenue_pkr: number;
  total_orders: number;
  total_products: number;
  out_of_stock_count: number;
  orders_by_status: Record<string, number>;
  recent_sales: { date: string; revenue_pkr: number; orders: number }[];
  top_selling_products: { name: string; sold: number; revenue_pkr: number }[];
}

export interface DescriptionGenResponse {
  title: string;
  description: string;
  seo_description: string;
  tags: string[];
  short_description: string;
}

export interface ImageSearchPrediction {
  predicted_category: string;
  confidence: number;
  disclaimer: string;
  similar_products: Product[];
}

