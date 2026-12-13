import { z } from "zod";
import type { Product, OrderWithItems } from "./store";
export const BACKEND_URL = "https://somarchef-backend.vercel.app";
export const backendId = z.string().regex(/^[1-9]\d*$/, "Invalid record ID.");
export const apiProductSchema = z.object({ id: z.number().int().positive(), name: z.string(), description: z.string().nullable().optional(), category: z.string().nullable().optional(), price: z.coerce.number().finite().nonnegative(), stock_quantity: z.number().int().nonnegative(), image_url: z.string().nullable().optional(), created_at: z.string() });
export const apiOrderSchema = z.object({ id: z.number().int().positive(), user_id: z.number().int(), full_name: z.string(), email: z.string(), phone_number: z.string(), delivery_address: z.string(), city: z.string(), state: z.string().nullable().optional(), delivery_instructions: z.string().nullable().optional(), payment_method: z.string(), payment_reference: z.string().nullable().optional(), payment_status: z.string(), receipt: z.string().nullable().optional(), receipt_url: z.string().nullable().optional(), status: z.string(), total_amount: z.coerce.number().finite().nonnegative(), created_at: z.string(), items: z.array(z.object({ product_id: z.number().int().nullable().optional(), product_name: z.string(), unit_price: z.coerce.number().finite().nonnegative(), quantity: z.number().int().positive() })) });
export const apiUserSchema = z.object({ id: z.number().int(), email: z.string(), role: z.string() });
export const apiCartSchema = z.object({ id: z.number().int().positive(), product_id: z.number().int().positive(), quantity: z.number().int().positive() });
export const bankSchema = z.object({ id: z.number().int().positive(), bank_name: z.string(), account_name: z.string(), account_number: z.string() });
export function mediaUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try { const url = new URL(value, BACKEND_URL + "/"); return url.protocol === "https:" ? url.href : null; } catch { return null; }
}
export function mapProduct(row: z.infer<typeof apiProductSchema>): Product {
  return { id: String(row.id), name: row.name, description: row.description ?? "", price: row.price, stock_quantity: row.stock_quantity, category: row.category ?? "Cookware", image_url: mediaUrl(row.image_url), resolved_image_url: mediaUrl(row.image_url), is_sample: false, created_at: row.created_at };
}
export function mapOrder(row: z.infer<typeof apiOrderSchema>): OrderWithItems {
  return { id: String(row.id), customer_name: row.full_name, customer_email: row.email, customer_phone: row.phone_number, delivery_address: row.delivery_address, delivery_city: row.city, delivery_state: row.state ?? "", notes: row.delivery_instructions ?? "", payment_method: row.payment_method, payment_reference: row.payment_reference ?? "", receipt_path: row.receipt ?? row.receipt_url ?? null, payment_status: row.payment_status, status: row.status, total_amount: row.total_amount, created_at: row.created_at, order_items: row.items.map((item, index) => ({ id: `${row.id}-${index}`, order_id: String(row.id), product_id: item.product_id == null ? null : String(item.product_id), product_name: item.product_name, unit_price: item.unit_price, quantity: item.quantity })) };
}
export function cartChanges(current: z.infer<typeof apiCartSchema>[], desired: { product_id: string; quantity: number }[]) {
  const wanted = new Map(desired.map(item => [Number(item.product_id), item.quantity]));
  const seen = new Set<number>();
  const remove: number[] = []; const update: { id: number; quantity: number }[] = [];
  for (const item of current) {
    const quantity = wanted.get(item.product_id);
    if (quantity === undefined || seen.has(item.product_id)) remove.push(item.id);
    else { seen.add(item.product_id); if (item.quantity !== quantity) update.push({ id: item.id, quantity }); }
  }
  const add = desired.filter(item => !seen.has(Number(item.product_id))).map(item => ({ product_id: Number(item.product_id), quantity: item.quantity }));
  return { remove, update, add };
}
