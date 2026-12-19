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

export const PRODUCT_CATEGORIES = [
  "Pans",
  "Pots",
  "Utensils",
  "Knives",
  "Bakeware",
  "Cookware",
] as const;

export const LOGO_URL = "/somarchef-logo.png";

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}
