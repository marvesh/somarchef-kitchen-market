export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category: string;
  image_url: string | null;
  resolved_image_url: string | null;
  is_sample: boolean;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = "pending" | "confirmed" | "fulfilled" | "cancelled";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
}

export interface OrderWithItems {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  notes: string;
  receipt_path: string | null;
  payment_method: string;
  payment_reference: string;
  delivery_city: string;
  delivery_state: string;
  status: string;
  payment_status?: string;
  total_amount: number;
  created_at: string;
  order_items: OrderItem[];
}

export const PRODUCT_CATEGORIES = ["Pans", "Pots", "Utensils", "Knives", "Bakeware", "Cookware"] as const;

export const LOGO_URL = "/somarchef-logo.png";

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}